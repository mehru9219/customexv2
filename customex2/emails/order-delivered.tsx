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

interface OrderDeliveredEmailProps {
  orderNumber: string;
  customerName: string;
  itemCount: number;
}

export default function OrderDeliveredEmail({
  orderNumber = "BT-2024-000001",
  customerName = "John Doe",
  itemCount = 2,
}: OrderDeliveredEmailProps) {
  return (
    <Html>
      <Head />
      <Preview>Order {orderNumber} delivered - BoxTote</Preview>
      <Body style={main}>
        <Container style={container}>
          <Section style={iconSection}>
            <Text style={checkIcon}>✓</Text>
          </Section>

          <Heading style={h1}>Order Delivered!</Heading>
          <Text style={text}>Hi {customerName},</Text>
          <Text style={text}>
            Great news! Your order has been delivered. We hope you love your new
            custom products!
          </Text>

          <Section style={orderBox}>
            <Text style={orderNumberText}>Order #{orderNumber}</Text>
            <Text style={orderMeta}>
              {itemCount} item{itemCount !== 1 ? "s" : ""} delivered
            </Text>
          </Section>

          <Section style={statusSection}>
            <Text style={statusLabel}>Order Complete</Text>
            <Section style={statusSteps}>
              <Text style={statusStepComplete}>1. Order Placed</Text>
              <Text style={statusStepComplete}>2. Accepted</Text>
              <Text style={statusStepComplete}>3. In Production</Text>
              <Text style={statusStepComplete}>4. Delivered</Text>
            </Section>
          </Section>

          <Hr style={hr} />

          <Text style={feedbackText}>
            We&apos;d love to hear what you think! If you have any feedback or
            questions about your order, please don&apos;t hesitate to reach out.
          </Text>

          <Text style={footerText}>
            Thank you for choosing BoxTote. We look forward to serving you
            again!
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

const iconSection = {
  textAlign: "center" as const,
  margin: "0 0 20px",
};

const checkIcon = {
  backgroundColor: "#059669",
  borderRadius: "50%",
  color: "#ffffff",
  display: "inline-block",
  fontSize: "32px",
  fontWeight: "bold",
  height: "60px",
  lineHeight: "60px",
  margin: "0",
  textAlign: "center" as const,
  width: "60px",
};

const h1 = {
  color: "#1f2937",
  fontSize: "24px",
  fontWeight: "600",
  lineHeight: "1.3",
  margin: "0 0 20px",
  textAlign: "center" as const,
};

const text = {
  color: "#4b5563",
  fontSize: "16px",
  lineHeight: "1.5",
  margin: "0 0 12px",
};

const orderBox = {
  backgroundColor: "#ecfdf5",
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
  color: "#059669",
  fontSize: "14px",
  fontWeight: "500",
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

const hr = {
  borderColor: "#e5e7eb",
  margin: "24px 0",
};

const feedbackText = {
  color: "#4b5563",
  fontSize: "14px",
  lineHeight: "1.5",
  margin: "16px 0",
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
