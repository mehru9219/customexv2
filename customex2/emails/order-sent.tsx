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

interface OrderSentEmailProps {
  orderNumber: string;
  customerName: string;
  itemCount: number;
}

export default function OrderSentEmail({
  orderNumber = "BT-2024-000001",
  customerName = "John Doe",
  itemCount = 2,
}: OrderSentEmailProps) {
  return (
    <Html>
      <Head />
      <Preview>Order {orderNumber} is in production - BoxTote</Preview>
      <Body style={main}>
        <Container style={container}>
          <Heading style={h1}>Your Order is in Production</Heading>
          <Text style={text}>Hi {customerName},</Text>
          <Text style={text}>
            Your order has been sent to our manufacturing partner and is now
            being produced. We&apos;ll notify you when it&apos;s on its way!
          </Text>

          <Section style={orderBox}>
            <Text style={orderNumberText}>Order #{orderNumber}</Text>
            <Text style={orderMeta}>
              {itemCount} item{itemCount !== 1 ? "s" : ""}
            </Text>
          </Section>

          <Section style={statusSection}>
            <Text style={statusLabel}>Status Update</Text>
            <Section style={statusSteps}>
              <Text style={statusStepComplete}>1. Order Placed</Text>
              <Text style={statusStepComplete}>2. Accepted</Text>
              <Text style={statusStepActive}>3. In Production</Text>
              <Text style={statusStepPending}>4. Delivered</Text>
            </Section>
          </Section>

          <Hr style={hr} />

          <Text style={footerText}>
            Production typically takes 3-5 business days. We&apos;ll send you a
            confirmation when your order has been shipped. If you have any
            questions, please reply to this email.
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
  backgroundColor: "#f3f4f6",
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

const orderMeta = {
  color: "#6b7280",
  fontSize: "14px",
  margin: "4px 0 0",
};

const statusSection = {
  margin: "24px 0",
};

const statusLabel = {
  color: "#1f2937",
  fontSize: "16px",
  fontWeight: "600",
  margin: "0 0 12px",
};

const statusSteps = {
  backgroundColor: "#f9fafb",
  borderRadius: "8px",
  padding: "16px",
};

const statusStepComplete = {
  color: "#059669",
  fontSize: "14px",
  margin: "8px 0",
};

const statusStepActive = {
  color: "#2563eb",
  fontSize: "14px",
  fontWeight: "600",
  margin: "8px 0",
  padding: "8px 12px",
  backgroundColor: "#dbeafe",
  borderRadius: "4px",
};

const statusStepPending = {
  color: "#9ca3af",
  fontSize: "14px",
  margin: "8px 0",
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
