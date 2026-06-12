type OrderLine = {
  mealName: string;
  quantity: number;
};

type SellerNotification = {
  seller: string;
  contactName: string;
  mobile: string;
  email: string;
  lines: OrderLine[];
};

type OrderRequest = {
  orderId: string;
  total: number;
  customerName: string;
  customerMobile: string;
  customerEmail?: string;
  sellerNotifications: SellerNotification[];
};

type NotificationResult = {
  seller: string;
  channel: "sms" | "email";
  status: "sent" | "skipped" | "failed";
  message: string;
};

export async function POST(request: Request) {
  const order = (await request.json()) as OrderRequest;
  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  const fromNumber = process.env.TWILIO_FROM_NUMBER;
  const resendApiKey = process.env.RESEND_API_KEY;
  const emailFromAddress = process.env.EMAIL_FROM_ADDRESS;
  const smsIsConfigured = Boolean(accountSid && authToken && fromNumber);
  const emailIsConfigured = Boolean(resendApiKey && emailFromAddress);

  if (!smsIsConfigured && !emailIsConfigured) {
    return Response.json(
      {
        ok: false,
        message:
          "Notifications are not configured yet. Add RESEND_API_KEY and EMAIL_FROM_ADDRESS for email, or Twilio values for SMS.",
        results: [],
      },
      { status: 400 },
    );
  }

  const resultGroups = await Promise.all(
    order.sellerNotifications.map(async (notification) =>
      Promise.all([
        sendSmsNotification(order, notification, {
          accountSid,
          authToken,
          fromNumber,
          isConfigured: smsIsConfigured,
        }),
        sendEmailNotification(order, notification, {
          apiKey: resendApiKey,
          fromAddress: emailFromAddress,
          isConfigured: emailIsConfigured,
        }),
      ]),
    ),
  );
  const customerEmailResult = await sendCustomerOrderEmail(order, {
    apiKey: resendApiKey,
    fromAddress: emailFromAddress,
    isConfigured: emailIsConfigured,
  });
  const results = [...resultGroups.flat(), customerEmailResult];

  return Response.json({
    ok: results.some((result) => result.status === "sent"),
    message: summarizeResults(results),
    results,
  });
}

async function sendSmsNotification(
  order: OrderRequest,
  notification: SellerNotification,
  config: {
    accountSid?: string;
    authToken?: string;
    fromNumber?: string;
    isConfigured: boolean;
  },
) {
  if (!config.isConfigured) {
    return {
      seller: notification.seller,
      channel: "sms",
      status: "skipped",
      message: "SMS is not configured.",
    } satisfies NotificationResult;
  }

  if (!notification.mobile) {
    return {
      seller: notification.seller,
      channel: "sms",
      status: "skipped",
      message: "No private mobile number saved for this seller.",
    } satisfies NotificationResult;
  }

  const body = buildSellerMessage(order, notification);
  const response = await fetch(
    `https://api.twilio.com/2010-04-01/Accounts/${config.accountSid}/Messages.json`,
    {
      method: "POST",
      headers: {
        Authorization: `Basic ${Buffer.from(
          `${config.accountSid}:${config.authToken}`,
        ).toString("base64")}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        From: config.fromNumber ?? "",
        To: notification.mobile,
        Body: body,
      }),
    },
  );

  if (!response.ok) {
    const error = await response.json().catch(() => null);

    return {
      seller: notification.seller,
      channel: "sms",
      status: "failed",
      message:
        error?.message ??
        `Twilio returned ${response.status} for this seller.`,
    } satisfies NotificationResult;
  }

  return {
    seller: notification.seller,
    channel: "sms",
    status: "sent",
    message: "SMS sent to the private mobile number on file.",
  } satisfies NotificationResult;
}

async function sendEmailNotification(
  order: OrderRequest,
  notification: SellerNotification,
  config: {
    apiKey?: string;
    fromAddress?: string;
    isConfigured: boolean;
  },
) {
  if (!config.isConfigured) {
    return {
      seller: notification.seller,
      channel: "email",
      status: "skipped",
      message: "Email is not configured.",
    } satisfies NotificationResult;
  }

  if (!notification.email) {
    return {
      seller: notification.seller,
      channel: "email",
      status: "skipped",
      message: "No private email saved for this seller.",
    } satisfies NotificationResult;
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: config.fromAddress,
      to: notification.email,
      subject: `New Polyeats order ${order.orderId}`,
      text: buildSellerEmail(order, notification),
    }),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => null);

    return {
      seller: notification.seller,
      channel: "email",
      status: "failed",
      message:
        error?.message ??
        `Email provider returned ${response.status} for this seller.`,
    } satisfies NotificationResult;
  }

  return {
    seller: notification.seller,
    channel: "email",
    status: "sent",
    message: "Email sent to the private seller email on file.",
  } satisfies NotificationResult;
}

async function sendCustomerOrderEmail(
  order: OrderRequest,
  config: {
    apiKey?: string;
    fromAddress?: string;
    isConfigured: boolean;
  },
) {
  if (!config.isConfigured) {
    return {
      seller: order.customerName,
      channel: "email",
      status: "skipped",
      message: "Customer tracking email is not configured.",
    } satisfies NotificationResult;
  }

  if (!order.customerEmail) {
    return {
      seller: order.customerName,
      channel: "email",
      status: "skipped",
      message: "No customer email was added for tracking notifications.",
    } satisfies NotificationResult;
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: config.fromAddress,
      to: order.customerEmail,
      subject: `Your Polyeats tracking number is ${order.orderId}`,
      text: buildCustomerEmail(order),
    }),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => null);

    return {
      seller: order.customerName,
      channel: "email",
      status: "failed",
      message:
        error?.message ??
        `Customer email returned ${response.status}.`,
    } satisfies NotificationResult;
  }

  return {
    seller: order.customerName,
    channel: "email",
    status: "sent",
    message: "Tracking email sent to the customer.",
  } satisfies NotificationResult;
}

function buildSellerMessage(order: OrderRequest, notification: SellerNotification) {
  const items = notification.lines
    .map((line) => `${line.quantity}x ${line.mealName}`)
    .join(", ");

  return `Polyeats order ${order.orderId}: ${items}. Total: $${order.total}. Please confirm when you can prepare this order.`;
}

function buildSellerEmail(order: OrderRequest, notification: SellerNotification) {
  const items = notification.lines
    .map((line) => `- ${line.quantity}x ${line.mealName}`)
    .join("\n");

  return `Hi ${notification.contactName},

A new Polyeats order has been created.

Order: ${order.orderId}
Customer: ${order.customerName}
Customer mobile: ${order.customerMobile}
Customer email: ${order.customerEmail || "Not provided"}
Total: $${order.total}

Items:
${items}

Please open your Polyeats seller portal to update the order status.`;
}

function buildCustomerEmail(order: OrderRequest) {
  return `Hi ${order.customerName},

Your Polyeats order has been confirmed.

Tracking number: ${order.orderId}
Current status: New
Track your order from the Polyeats tracking page using this number.

We will notify you when the status changes.`;
}

function summarizeResults(results: NotificationResult[]) {
  if (results.some((result) => result.status === "sent")) {
    return "Notification sent to at least one seller.";
  }

  const firstFailure = results.find((result) => result.status === "failed");

  if (firstFailure) {
    return firstFailure.message;
  }

  const firstSkipped = results.find((result) => result.status === "skipped");

  return firstSkipped?.message ?? "No seller notification was sent.";
}
