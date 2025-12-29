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
  Row,
  Column,
} from "@react-email/components";

interface OrderItem {
  productName: string;
  productType: "box" | "tote_bag";
  quantity: number;
  unitPrice: number;
  itemTotal: number;
  selectedFields: Array<{
    fieldName: string;
    selectedValue: string | string[] | number;
    priceModifier: number;
  }>;
}

interface OrderPlacedEmailProps {
  orderNumber: string;
  customerName: string;
  items: OrderItem[];
  subtotal: number;
  taxAmount: number;
  discountAmount: number;
  discountCode?: string;
  total: number;
  shippingAddress: {
    fullName: string;
    addressLine1: string;
    addressLine2?: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
    phone: string;
  };
}

function formatPrice(cents: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(cents / 100);
}

export default function OrderPlacedEmail({
  orderNumber = "BT-2024-000001",
  customerName = "John Doe",
  items = [
    {
      productName: "Custom Box",
      productType: "box" as const,
      quantity: 2,
      unitPrice: 1999,
      itemTotal: 3998,
      selectedFields: [
        { fieldName: "Size", selectedValue: "Medium", priceModifier: 500 },
      ],
    },
  ],
  subtotal = 3998,
  taxAmount = 320,
  discountAmount = 0,
  discountCode,
  total = 4318,
  shippingAddress = {
    fullName: "John Doe",
    addressLine1: "123 Main St",
    city: "New York",
    state: "NY",
    zipCode: "10001",
    country: "US",
    phone: "(555) 123-4567",
  },
}: OrderPlacedEmailProps) {
  return (
    <Html>
      <Head />
      <Preview>Order {orderNumber} confirmed - BoxTote</Preview>
      <Body style={main}>
        <Container style={container}>
          <Heading style={h1}>Order Confirmed</Heading>
          <Text style={text}>Hi {customerName},</Text>
          <Text style={text}>
            Thank you for your order! We&apos;ve received your payment and are
            preparing your items.
          </Text>

          <Section style={orderBox}>
            <Text style={orderNumberText}>Order #{orderNumber}</Text>
          </Section>

          <Heading as="h2" style={h2}>
            Order Details
          </Heading>

          {items.map((item, index) => (
            <Section key={index} style={itemRow}>
              <Row>
                <Column style={itemName}>
                  <Text style={itemTitle}>{item.productName}</Text>
                  <Text style={itemMeta}>
                    {item.productType === "box" ? "Box" : "Tote Bag"} × {item.quantity}
                  </Text>
                  {item.selectedFields.map((field, fieldIndex) => (
                    <Text key={fieldIndex} style={itemMeta}>
                      {field.fieldName}:{" "}
                      {Array.isArray(field.selectedValue)
                        ? field.selectedValue.join(", ")
                        : field.selectedValue}
                    </Text>
                  ))}
                </Column>
                <Column style={itemPrice}>
                  <Text style={priceText}>{formatPrice(item.itemTotal)}</Text>
                </Column>
              </Row>
            </Section>
          ))}

          <Hr style={hr} />

          <Section style={summarySection}>
            <Row>
              <Column>
                <Text style={summaryLabel}>Subtotal</Text>
              </Column>
              <Column style={summaryValue}>
                <Text style={priceText}>{formatPrice(subtotal)}</Text>
              </Column>
            </Row>
            {discountAmount > 0 && (
              <Row>
                <Column>
                  <Text style={discountLabel}>
                    Discount{discountCode && ` (${discountCode})`}
                  </Text>
                </Column>
                <Column style={summaryValue}>
                  <Text style={discountText}>-{formatPrice(discountAmount)}</Text>
                </Column>
              </Row>
            )}
            <Row>
              <Column>
                <Text style={summaryLabel}>Tax</Text>
              </Column>
              <Column style={summaryValue}>
                <Text style={priceText}>{formatPrice(taxAmount)}</Text>
              </Column>
            </Row>
            <Row>
              <Column>
                <Text style={totalLabel}>Total</Text>
              </Column>
              <Column style={summaryValue}>
                <Text style={totalText}>{formatPrice(total)}</Text>
              </Column>
            </Row>
          </Section>

          <Hr style={hr} />

          <Heading as="h2" style={h2}>
            Shipping Address
          </Heading>
          <Section style={addressSection}>
            <Text style={addressText}>{shippingAddress.fullName}</Text>
            <Text style={addressText}>{shippingAddress.addressLine1}</Text>
            {shippingAddress.addressLine2 && (
              <Text style={addressText}>{shippingAddress.addressLine2}</Text>
            )}
            <Text style={addressText}>
              {shippingAddress.city}, {shippingAddress.state}{" "}
              {shippingAddress.zipCode}
            </Text>
            <Text style={addressText}>{shippingAddress.country}</Text>
            <Text style={addressText}>{shippingAddress.phone}</Text>
          </Section>

          <Hr style={hr} />

          <Text style={footerText}>
            We&apos;ll send you another email when your order ships. If you have
            any questions, please reply to this email.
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

const h2 = {
  color: "#1f2937",
  fontSize: "18px",
  fontWeight: "600",
  lineHeight: "1.3",
  margin: "24px 0 12px",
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
};

const orderNumberText = {
  color: "#1f2937",
  fontSize: "18px",
  fontWeight: "600",
  margin: "0",
  textAlign: "center" as const,
};

const itemRow = {
  margin: "12px 0",
};

const itemName = {
  verticalAlign: "top" as const,
};

const itemTitle = {
  color: "#1f2937",
  fontSize: "16px",
  fontWeight: "500",
  margin: "0",
};

const itemMeta = {
  color: "#6b7280",
  fontSize: "14px",
  margin: "4px 0 0",
};

const itemPrice = {
  textAlign: "right" as const,
  verticalAlign: "top" as const,
  width: "100px",
};

const priceText = {
  color: "#1f2937",
  fontSize: "16px",
  margin: "0",
};

const hr = {
  borderColor: "#e5e7eb",
  margin: "24px 0",
};

const summarySection = {
  margin: "16px 0",
};

const summaryLabel = {
  color: "#6b7280",
  fontSize: "14px",
  margin: "8px 0",
};

const summaryValue = {
  textAlign: "right" as const,
  width: "120px",
};

const discountLabel = {
  color: "#059669",
  fontSize: "14px",
  margin: "8px 0",
};

const discountText = {
  color: "#059669",
  fontSize: "16px",
  margin: "0",
};

const totalLabel = {
  color: "#1f2937",
  fontSize: "16px",
  fontWeight: "600",
  margin: "8px 0",
};

const totalText = {
  color: "#1f2937",
  fontSize: "18px",
  fontWeight: "600",
  margin: "0",
};

const addressSection = {
  margin: "12px 0",
};

const addressText = {
  color: "#4b5563",
  fontSize: "14px",
  margin: "4px 0",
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
