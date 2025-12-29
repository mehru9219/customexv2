import {
  Body,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Preview,
  Section,
  Text,
} from "@react-email/components";

interface OrderCancelledEmailProps {
  orderNumber: string;
  customerName: string;
  refundAmount: number;
  reason?: string;
}

function formatPrice(cents: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(cents / 100);
}

export default function OrderCancelledEmail({
  orderNumber = "BT-2024-000001",
  customerName = "John Doe",
  refundAmount = 4318,
  reason = "Customer requested cancellation",
}: OrderCancelledEmailProps) {
  return (
    <Html>
      <Head />
      <Preview>Order {orderNumber} cancelled - BoxTote</Preview>
      <Body style={main}>
        <Container style={container}>
          <Heading style={h1}>Order Cancelled</Heading>
          <Text style={text}>Hi {customerName},</Text>
          <Text style={text}>
            Your order has been cancelled and a refund has been initiated.
          </Text>

          <Section style={orderBox}>
            <Text style={orderNumberText}>Order #{orderNumber}</Text>
            <Text style={statusText}>Cancelled</Text>
          </Section>

          <Section style={refundSection}>
            <Text style={refundLabel}>Refund Details</Text>
            <Section style={refundBox}>
              <Text style={refundAmount}>
                Refund Amount: {formatPrice(refundAmount)}
              </Text>
              <Text style={refundNote}>
                The refund will be credited to your original payment method
                within 5-10 business days.
              </Text>
            </Section>
          </Section>

          {reason && (
            <Section style={reasonSection}>
              <Text style={reasonLabel}>Reason</Text>
              <Text style={reasonText}>{reason}</Text>
            </Section>
          )}

          <Hr style={hr} />

          <Text style={footerText}>
            If you have any questions about this cancellation or the refund
            process, please reply to this email or contact our support team.
          </Text>

          <Text style={footer}>
            © {new Date().getFullYear()} BoxTote. All rights reserved.
          </Text>
        </Container>
      </Body>
    </Html>
  );
}

const main = {
  backgroundColor: "#f6f9fc",
  fontFamily:
    '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Ubuntu, sans-serif',
};

const container = {
  backgroundColor: "#ffffff",
  margin: "0 auto",
  padding: "40px 20px",
  maxWidth: "600px",
};

const h1 = {
  color: "#1f2937",
  fontSize: "24px",
  fontWeight: "600",
  lineHeight: "1.3",
  margin: "0 0 20px",
};

const text = {
  color: "#4b5563",
  fontSize: "16px",
  lineHeight: "1.5",
  margin: "0 0 12px",
};

const orderBox = {
  backgroundColor: "#fef2f2",
  borderRadius: "8px",
  padding: "16px",
  margin: "20px 0",
  textAlign: "center" as const,
};

const orderNumberText = {
  color: "#1f2937",
  fontSize: "18px",
  fontWeight: "600",
  margin: "0",
};

const statusText = {
  color: "#dc2626",
  fontSize: "14px",
  fontWeight: "500",
  margin: "4px 0 0",
};

const refundSection = {
  margin: "24px 0",
};

const refundLabel = {
  color: "#1f2937",
  fontSize: "16px",
  fontWeight: "600",
  margin: "0 0 12px",
};

const refundBox = {
  backgroundColor: "#f9fafb",
  borderRadius: "8px",
  padding: "16px",
};

const refundAmount = {
  color: "#059669",
  fontSize: "18px",
  fontWeight: "600",
  margin: "0 0 8px",
};

const refundNote = {
  color: "#6b7280",
  fontSize: "14px",
  margin: "0",
};

const reasonSection = {
  margin: "24px 0",
};

const reasonLabel = {
  color: "#1f2937",
  fontSize: "16px",
  fontWeight: "600",
  margin: "0 0 8px",
};

const reasonText = {
  color: "#4b5563",
  fontSize: "14px",
  fontStyle: "italic",
  margin: "0",
  padding: "12px",
  backgroundColor: "#f9fafb",
  borderRadius: "4px",
};

const hr = {
  borderColor: "#e5e7eb",
  margin: "24px 0",
};

const footerText = {
  color: "#6b7280",
  fontSize: "14px",
  lineHeight: "1.5",
  margin: "24px 0",
};

const footer = {
  color: "#9ca3af",
  fontSize: "12px",
  margin: "24px 0 0",
  textAlign: "center" as const,
};
