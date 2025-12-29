import {
  Body,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Link,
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
  selectedFields: Array<{
    fieldName: string;
    selectedValue: string | string[] | number;
  }>;
  customization?: {
    toteSide?: string;
    images: Array<{
      fileId: string;
      downloadUrl: string;
    }>;
  };
}

interface ManufacturerOrderEmailProps {
  orderNumber: string;
  items: OrderItem[];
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

export default function ManufacturerOrderEmail({
  orderNumber = "BT-2024-000001",
  items = [
    {
      productName: "Custom Box",
      productType: "box" as const,
      quantity: 2,
      selectedFields: [
        { fieldName: "Size", selectedValue: "Medium" },
        { fieldName: "Color", selectedValue: "Kraft" },
      ],
      customization: {
        images: [
          {
            fileId: "file123",
            downloadUrl: "https://example.com/download/file123",
          },
        ],
      },
    },
  ],
  shippingAddress = {
    fullName: "John Doe",
    addressLine1: "123 Main St",
    city: "New York",
    state: "NY",
    zipCode: "10001",
    country: "US",
    phone: "(555) 123-4567",
  },
}: ManufacturerOrderEmailProps) {
  return (
    <Html>
      <Head />
      <Preview>New Order {orderNumber} - BoxTote Manufacturing Request</Preview>
      <Body style={main}>
        <Container style={container}>
          <Heading style={h1}>New Manufacturing Order</Heading>
          <Text style={text}>
            A new order has been accepted and is ready for production.
          </Text>

          <Section style={orderBox}>
            <Text style={orderNumberText}>Order #{orderNumber}</Text>
            <Text style={orderMeta}>
              {items.reduce((sum, item) => sum + item.quantity, 0)} total items
            </Text>
          </Section>

          <Heading as="h2" style={h2}>
            Items to Produce
          </Heading>

          {items.map((item, index) => (
            <Section key={index} style={itemSection}>
              <Text style={itemHeader}>
                Item {index + 1}: {item.productName}
              </Text>
              <Section style={itemDetails}>
                <Row>
                  <Column style={labelColumn}>
                    <Text style={label}>Type:</Text>
                  </Column>
                  <Column>
                    <Text style={value}>
                      {item.productType === "box" ? "Box" : "Tote Bag"}
                    </Text>
                  </Column>
                </Row>
                <Row>
                  <Column style={labelColumn}>
                    <Text style={label}>Quantity:</Text>
                  </Column>
                  <Column>
                    <Text style={value}>{item.quantity}</Text>
                  </Column>
                </Row>

                {item.selectedFields.map((field, fieldIndex) => (
                  <Row key={fieldIndex}>
                    <Column style={labelColumn}>
                      <Text style={label}>{field.fieldName}:</Text>
                    </Column>
                    <Column>
                      <Text style={value}>
                        {Array.isArray(field.selectedValue)
                          ? field.selectedValue.join(", ")
                          : field.selectedValue}
                      </Text>
                    </Column>
                  </Row>
                ))}

                {item.customization &&
                  item.productType === "tote_bag" &&
                  item.customization.toteSide && (
                    <Row>
                      <Column style={labelColumn}>
                        <Text style={label}>Print Side:</Text>
                      </Column>
                      <Column>
                        <Text style={value}>
                          {item.customization.toteSide === "front_back"
                            ? "Front & Back"
                            : "Front Only"}
                        </Text>
                      </Column>
                    </Row>
                  )}
              </Section>

              {item.customization &&
                item.customization.images &&
                item.customization.images.length > 0 && (
                  <Section style={imagesSection}>
                    <Text style={imagesLabel}>
                      Custom Images ({item.customization.images.length}):
                    </Text>
                    {item.customization.images.map((image, imgIndex) => (
                      <Text key={imgIndex} style={imageLink}>
                        <Link href={image.downloadUrl} style={downloadLink}>
                          Download Image {imgIndex + 1}
                        </Link>
                      </Text>
                    ))}
                  </Section>
                )}
            </Section>
          ))}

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
            This is an automated notification from BoxTote. Please contact us if
            you have any questions about this order.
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
  backgroundColor: "#eff6ff",
  borderRadius: "8px",
  padding: "16px",
  margin: "20px 0",
  textAlign: "center" as const,
};

const orderNumberText = {
  color: "#1e40af",
  fontSize: "20px",
  fontWeight: "600",
  margin: "0",
};

const orderMeta = {
  color: "#3b82f6",
  fontSize: "14px",
  margin: "4px 0 0",
};

const itemSection = {
  border: "1px solid #e5e7eb",
  borderRadius: "8px",
  margin: "16px 0",
  overflow: "hidden",
};

const itemHeader = {
  backgroundColor: "#f3f4f6",
  color: "#1f2937",
  fontSize: "16px",
  fontWeight: "600",
  margin: "0",
  padding: "12px 16px",
};

const itemDetails = {
  padding: "16px",
};

const labelColumn = {
  width: "140px",
};

const label = {
  color: "#6b7280",
  fontSize: "14px",
  margin: "4px 0",
};

const value = {
  color: "#1f2937",
  fontSize: "14px",
  fontWeight: "500",
  margin: "4px 0",
};

const imagesSection = {
  backgroundColor: "#fefce8",
  borderTop: "1px solid #e5e7eb",
  padding: "16px",
};

const imagesLabel = {
  color: "#854d0e",
  fontSize: "14px",
  fontWeight: "600",
  margin: "0 0 8px",
};

const imageLink = {
  margin: "4px 0",
};

const downloadLink = {
  backgroundColor: "#2563eb",
  borderRadius: "4px",
  color: "#ffffff",
  display: "inline-block",
  fontSize: "14px",
  padding: "8px 16px",
  textDecoration: "none",
};

const hr = {
  borderColor: "#e5e7eb",
  margin: "24px 0",
};

const addressSection = {
  backgroundColor: "#f9fafb",
  borderRadius: "8px",
  padding: "16px",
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
