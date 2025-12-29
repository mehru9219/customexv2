# BoxTote Feature Specification

> Complete feature documentation for the BoxTote e-commerce platform. Every feature is specified with user stories, acceptance criteria, edge cases, and UI behavior.

---

## Table of Contents

1. [Product Browsing](#1-product-browsing)
2. [Product Configuration](#2-product-configuration)
3. [Image Customization Editor](#3-image-customization-editor)
4. [Shopping Cart](#4-shopping-cart)
5. [Checkout & Payment](#5-checkout--payment)
6. [User Dashboard](#6-user-dashboard)
7. [Saved Designs](#7-saved-designs)
8. [Order Tracking](#8-order-tracking)
9. [Admin: Product Management](#9-admin-product-management)
10. [Admin: Dynamic Fields](#10-admin-dynamic-fields)
11. [Admin: Order Management](#11-admin-order-management)
12. [Admin: Settings](#12-admin-settings)
13. [Email Notifications](#13-email-notifications)
14. [Authentication](#14-authentication)
15. [Internationalization](#15-internationalization)

---

## 1. Product Browsing

### 1.1 Homepage

**Purpose:** Landing page that showcases featured products and guides users to browse.

**User Story:**
> As a visitor, I want to see featured products on the homepage so I can quickly discover what's available.

**UI Components:**
```
┌─────────────────────────────────────────────────────────────────┐
│  [Logo]              [Products]  [EN/ES]  [Sign In]  [Cart (3)] │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│                    HERO SECTION                                 │
│         "Custom Boxes & Tote Bags Made Easy"                    │
│                   [Shop Now →]                                  │
│                                                                 │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  Featured Products                                              │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐           │
│  │  [img]   │ │  [img]   │ │  [img]   │ │  [img]   │           │
│  │ Box S    │ │ Box M    │ │ Tote S   │ │ Tote L   │           │
│  │ $12.99   │ │ $18.99   │ │ $9.99    │ │ $14.99   │           │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘           │
│                                                                 │
│                    [View All Products →]                        │
│                                                                 │
├─────────────────────────────────────────────────────────────────┤
│  Footer: About | Contact | Terms | Privacy | Language          │
└─────────────────────────────────────────────────────────────────┘
```

**Behavior:**
| Element | Action | Result |
|---------|--------|--------|
| Logo | Click | Navigate to homepage |
| Products nav | Click | Navigate to /products |
| EN/ES toggle | Click | Switch language, persist in localStorage |
| Sign In | Click | Navigate to /sign-in |
| Cart icon | Click | Navigate to /cart |
| Cart badge | - | Shows item count, hidden if 0 |
| Shop Now | Click | Navigate to /products |
| Product card | Click | Navigate to /products/[id] |
| View All Products | Click | Navigate to /products |

**Acceptance Criteria:**
- [ ] Page loads in under 2 seconds
- [ ] Featured products show max 4 items (admin-configurable later, hardcoded for MVP)
- [ ] Inactive products never appear
- [ ] Cart badge updates in real-time when items added/removed
- [ ] Language toggle persists across sessions
- [ ] Hero image is optimized (WebP, lazy-loaded below fold)

---

### 1.2 Products Listing Page

**Purpose:** Display all available products with optional filtering.

**User Story:**
> As a customer, I want to browse all products so I can find what I need.

**URL:** `/products`

**UI Components:**
```
┌─────────────────────────────────────────────────────────────────┐
│  [Header - same as homepage]                                    │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  All Products                                                   │
│                                                                 │
│  Filter: [All ▼] [Boxes] [Tote Bags]                            │
│                                                                 │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐             │
│  │              │ │              │ │              │             │
│  │    [img]     │ │    [img]     │ │    [img]     │             │
│  │              │ │              │ │              │             │
│  │ Product Name │ │ Product Name │ │ Product Name │             │
│  │ Starting at  │ │ Starting at  │ │ Starting at  │             │
│  │ $XX.XX       │ │ $XX.XX       │ │ $XX.XX       │             │
│  └──────────────┘ └──────────────┘ └──────────────┘             │
│                                                                 │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐             │
│  │    ...       │ │    ...       │ │    ...       │             │
│  └──────────────┘ └──────────────┘ └──────────────┘             │
│                                                                 │
│                    [Load More] (if > 12 products)               │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

**Behavior:**
| Element | Action | Result |
|---------|--------|--------|
| Filter tabs | Click | Filter products by type, update URL query param |
| Product card | Click | Navigate to /products/[id] |
| Product card | Hover | Subtle scale animation (1.02x) |
| Load More | Click | Fetch next 12 products, append to grid |

**Data Display:**
- Product image (first image from gallery)
- Product name (localized)
- "Starting at $XX.XX" (base price, formatted for locale)

**Acceptance Criteria:**
- [ ] Only active products displayed
- [ ] Grid is responsive: 3 columns desktop, 2 tablet, 1-2 mobile
- [ ] Filter state persisted in URL (?type=box)
- [ ] "No products found" message if filter returns empty
- [ ] Skeleton loaders shown during initial fetch
- [ ] Load More button hidden if all products loaded

**Edge Cases:**
| Scenario | Behavior |
|----------|----------|
| No products exist | Show "No products available yet" message |
| Only boxes exist | Tote Bags filter shows empty state |
| Product becomes inactive | Removed from list on next fetch |

---

### 1.3 Product Detail Page

**Purpose:** Display single product with full details and configuration options.

**User Story:**
> As a customer, I want to see product details and configure options before adding to cart.

**URL:** `/products/[id]`

**UI Components:**
```
┌─────────────────────────────────────────────────────────────────┐
│  [Header]                                                       │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ← Back to Products                                             │
│                                                                 │
│  ┌────────────────────┐   Product Name                          │
│  │                    │   ────────────────────                  │
│  │                    │   $XX.XX (updates dynamically)          │
│  │   [Main Image]     │                                         │
│  │                    │   Description text goes here...         │
│  │                    │                                         │
│  ├────────────────────┤   ────────────────────                  │
│  │ [t1] [t2] [t3] [t4]│   Size *                                │
│  └────────────────────┘   [Small] [Medium +$5] [Large +$10]     │
│                                                                 │
│                           Color                                 │
│                           [White ▼]                             │
│                                                                 │
│                           ▼ Additional Options                  │
│                           ┌─────────────────────────────┐       │
│                           │ □ Add Handle (+$2)          │       │
│                           │ □ Add Window (+$3)          │       │
│                           └─────────────────────────────┘       │
│                                                                 │
│                           ────────────────────                  │
│                           Customization                         │
│                           [📷 Add Image]                        │
│                           (or drag and drop)                    │
│                                                                 │
│                           ┌─────┐ ┌─────┐                       │
│                           │[img]│ │[img]│  2/5 images           │
│                           │  ✕  │ │  ✕  │                       │
│                           └─────┘ └─────┘                       │
│                                                                 │
│                           ────────────────────                  │
│                           Quantity: [- 1 +]                     │
│                                                                 │
│                           Total: $XX.XX                         │
│                           [Add to Cart]                         │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

**Behavior - Image Gallery:**
| Element | Action | Result |
|---------|--------|--------|
| Main image | - | Shows currently selected image |
| Thumbnail | Click | Sets as main image |
| Thumbnail | - | Active state shows border |
| Main image | Click | Opens lightbox (optional, v2) |

**Behavior - Dynamic Fields:**
| Field Type | Rendering | Interaction |
|------------|-----------|-------------|
| select | Dropdown menu | Single selection |
| button group | Row of buttons | Single selection, active state |
| multiselect | Checkbox list | Multiple selections allowed |
| collapsible | Expandable section | Click header to toggle |
| checkbox | Single checkbox | Toggle on/off |
| number | Number input with +/- | Increment/decrement, min/max validation |

**Behavior - Price Calculation:**
```
Total = (Base Price + Sum of Selected Modifiers) × Quantity

Example:
- Base Price: $15.00
- Size: Large (+$10.00)
- Handle: Yes (+$2.00)
- Quantity: 2

Total = ($15.00 + $10.00 + $2.00) × 2 = $54.00
```

**Behavior - Customization Section:**
| Element | Action | Result |
|---------|--------|--------|
| Add Image button | Click | Opens file picker |
| File picker | Select file | Opens Customization Editor popup |
| Drag zone | Drop file | Opens Customization Editor popup |
| Thumbnail | Click | Opens Customization Editor with that image focused |
| Thumbnail ✕ | Click | Removes image (no confirmation) |
| Counter | - | Shows "X/5 images" |

**Behavior - Add to Cart:**
| Element | Action | Result |
|---------|--------|--------|
| Quantity - | Click | Decrease quantity (min 1) |
| Quantity + | Click | Increase quantity (max 100) |
| Quantity input | Type | Direct entry, validate 1-100 |
| Add to Cart | Click (with images) | Add to cart, show success toast |
| Add to Cart | Click (no images) | Show warning modal |

**Warning Modal (No Customization):**
```
┌─────────────────────────────────────────┐
│                                         │
│  ⚠️ No Customization                    │
│                                         │
│  Are you sure you want to continue      │
│  without adding any images?             │
│                                         │
│  [Add Images]         [Yes, Continue]   │
│                                         │
└─────────────────────────────────────────┘
```

| Button | Result |
|--------|--------|
| Add Images | Close modal, open file picker |
| Yes, Continue | Add to cart without images, show success toast |

**Acceptance Criteria:**
- [ ] All required fields must be selected before Add to Cart
- [ ] Price updates in real-time as options change
- [ ] Image upload accepts only PNG/JPG, max 10MB
- [ ] Maximum 5 images enforced (Add Image button hidden at limit)
- [ ] Invalid file shows error toast ("Only PNG and JPG files accepted")
- [ ] File too large shows error toast ("Image must be smaller than 10MB")
- [ ] Quantity validates to 1-100 range
- [ ] Product not found (inactive or deleted) shows 404 page
- [ ] Required field indicator (asterisk) shown
- [ ] Validation errors shown inline under fields

**Edge Cases:**
| Scenario | Behavior |
|----------|----------|
| Required field not selected | Show inline error, disable Add to Cart |
| Product has no dynamic fields | Only show customization and quantity |
| Product has no images | Show placeholder image |
| User not signed in | Add to Cart redirects to /sign-in |
| Product deactivated while viewing | Show "Product no longer available" on Add to Cart attempt |

---

## 2. Product Configuration

### 2.1 Dynamic Field Types

**Purpose:** Admin-created fields that modify product configuration and pricing.

#### 2.1.1 Select (Single Choice Dropdown)

**Use Case:** Color selection, material choice

**UI:**
```
Color *
[Select an option ▼]
┌─────────────────────┐
│ White               │
│ Kraft               │
│ Black (+$2)         │
└─────────────────────┘
```

**Behavior:**
- Required if marked required
- Shows price modifier if non-zero
- Selected value displayed in closed state
- Only one option selectable

---

#### 2.1.2 Button Group (Single Choice Visual)

**Use Case:** Size selection

**UI:**
```
Size *
┌───────┐ ┌───────────┐ ┌────────────┐
│ Small │ │ Medium    │ │ Large      │
│       │ │ +$5       │ │ +$10       │
└───────┘ └───────────┘ └────────────┘
   ○          ●              ○         ← Radio behavior
```

**Behavior:**
- Buttons act like radio buttons
- Active button has distinct style (filled/bordered)
- Shows price modifier if non-zero
- Only one selectable

---

#### 2.1.3 Multiselect (Multiple Choice)

**Use Case:** Add-ons, extras

**UI:**
```
Extras
┌─────────────────────────────────────┐
│ ☑ Ribbon (+$1)                      │
│ ☐ Gift Tag (+$0.50)                 │
│ ☑ Tissue Paper (+$1)                │
└─────────────────────────────────────┘
```

**Behavior:**
- Checkboxes allow multiple selections
- All modifiers of selected items added to price
- Never required (always optional)

---

#### 2.1.4 Collapsible Section

**Use Case:** Grouping optional extras under expandable header

**UI (Collapsed):**
```
▶ Additional Options
```

**UI (Expanded):**
```
▼ Additional Options
┌─────────────────────────────────────┐
│ ☐ Add Handle (+$2)                  │
│ ☐ Add Window (+$3)                  │
│ ☐ Reinforced Bottom (+$4)           │
└─────────────────────────────────────┘
```

**Behavior:**
- Click header to toggle expand/collapse
- Default state: collapsed
- Contains checkboxes (multiselect behavior)
- Arrow icon rotates on expand

---

#### 2.1.5 Checkbox (Single Toggle)

**Use Case:** Single add-on option

**UI:**
```
☐ Add custom message inside (+$3)
```

**Behavior:**
- Single checkbox toggle
- Adds modifier when checked

---

#### 2.1.6 Number Input

**Use Case:** Quantity-based options, dimensions

**UI:**
```
Number of Inserts
┌───┬─────┬───┐
│ - │  2  │ + │
└───┴─────┴───┘
```

**Behavior:**
- +/- buttons increment/decrement
- Direct typing allowed
- Min/max defined by admin
- Price modifier multiplied by value

---

### 2.2 Field Validation

**Validation Rules:**
| Field Type | Required Behavior | Validation |
|------------|-------------------|------------|
| select | Must select an option | Error if empty on submit |
| button group | Must select an option | Error if none selected |
| multiselect | Optional | No validation |
| collapsible | Optional | No validation |
| checkbox | Optional | No validation |
| number | Must have value | Min/max range validation |

**Error Display:**
```
Size *
┌───────┐ ┌───────────┐ ┌────────────┐
│ Small │ │ Medium    │ │ Large      │
└───────┘ └───────────┘ └────────────┘
⚠️ Please select a size
```

---

## 3. Image Customization Editor

### 3.1 Editor Popup Overview

**Purpose:** Allow users to upload, position, resize, and rotate images on product preview.

**Trigger:** 
- Click "Add Image" button on product page
- Select file from file picker

**UI Structure:**
```
┌─────────────────────────────────────────────────────────────────┐
│  Customize Your [Box/Tote Bag]                             [X]  │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │                                                           │  │
│  │                                                           │  │
│  │                    CANVAS AREA                            │  │
│  │              (Box Net or Tote Preview)                    │  │
│  │                                                           │  │
│  │                                                           │  │
│  └───────────────────────────────────────────────────────────┘  │
│                                                                 │
│  Images (2/5):                                                  │
│  ┌────────┐ ┌────────┐ ┌────────────────┐                       │
│  │ [img1] │ │ [img2] │ │ [+ Add More]   │                       │
│  │   ✕    │ │   ✕    │ │                │                       │
│  └────────┘ └────────┘ └────────────────┘                       │
│                                                                 │
├─────────────────────────────────────────────────────────────────┤
│  [Cancel]                                              [Done]   │
└─────────────────────────────────────────────────────────────────┘
```

---

### 3.2 Tote Bag Canvas

**Purpose:** Display tote bag with front (and optionally back) for image placement.

**UI - Front Only (Default):**
```
┌─────────────────────────────────────────────────────────────────┐
│  Side:  ● Front only    ○ Front + Back                         │
│                                                                 │
│                    ┌─────────────────────┐                      │
│                    │                     │                      │
│                    │                     │                      │
│                    │    [User Image]     │                      │
│                    │                     │                      │
│                    │       FRONT         │  ← Subtle watermark  │
│                    │      (20% opacity)  │                      │
│                    │                     │                      │
│                    └─────────────────────┘                      │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

**UI - Front + Back:**
```
┌─────────────────────────────────────────────────────────────────┐
│  Side:  ○ Front only    ● Front + Back                         │
│                                                                 │
│       ┌─────────────────┐     ┌─────────────────┐               │
│       │                 │     │                 │               │
│       │  [User Image]   │     │                 │               │
│       │                 │     │                 │               │
│       │     FRONT       │     │      BACK       │               │
│       │                 │     │                 │               │
│       └─────────────────┘     └─────────────────┘               │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

**Behavior:**
| Element | Action | Result |
|---------|--------|--------|
| Radio buttons | Click | Toggle between front only / front+back |
| Canvas | Drag image | Move image position |
| Canvas | Scroll/pinch on image | Resize image |
| Canvas | Two-finger rotate | Rotate image |
| Image on canvas | Click | Select image (show handles) |
| Image handles | Drag corner | Resize image |
| Image handles | Drag rotation handle | Rotate image |

**Face Label:**
- Text: "FRONT" or "BACK"
- Style: Uppercase, centered, 20% opacity
- Font size: Scales proportionally to canvas
- Positioned: Center of each face
- Z-index: Behind user images

---

### 3.3 Box Canvas (Cube Net)

**Purpose:** Display box net (6 faces) as single canvas for image placement.

**UI:**
```
┌─────────────────────────────────────────────────────────────────┐
│                                                                 │
│                         ┌───────────┐                           │
│                         │           │                           │
│                         │    TOP    │                           │
│                         │           │                           │
│                         └───────────┘                           │
│          ┌───────────┬───────────┬───────────┬───────────┐      │
│          │           │           │           │           │      │
│          │   LEFT    │   FRONT   │   RIGHT   │   BACK    │      │
│          │           │           │           │           │      │
│          └───────────┴───────────┴───────────┴───────────┘      │
│                         ┌───────────┐                           │
│                         │           │                           │
│                         │  BOTTOM   │                           │
│                         │           │                           │
│                         └───────────┘                           │
│                                                                 │
│            ↑ Entire area is ONE canvas                          │
│            ↑ User can drag image anywhere                       │
│            ↑ Face labels for guidance only                      │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

**Behavior:**
- Same image manipulation as tote bag
- Entire net is one continuous canvas
- Images can span multiple faces
- Images can be positioned anywhere
- Face labels are subtle guidance (20% opacity)

**Face Labels:**
| Face | Position | Label |
|------|----------|-------|
| Top | Center of top square | "TOP" |
| Left | Center of left square | "LEFT" |
| Front | Center of front square | "FRONT" |
| Right | Center of right square | "RIGHT" |
| Back | Center of back square | "BACK" |
| Bottom | Center of bottom square | "BOTTOM" |

---

### 3.4 Image Manipulation

**Purpose:** Allow precise control of uploaded images on canvas.

#### 3.4.1 Selecting Images

**Behavior:**
- Click image to select
- Selected image shows handles (resize corners + rotation handle)
- Click canvas background to deselect
- Only one image selected at a time

**Selected State UI:**
```
        ↻ (rotation handle)
        │
    ┌───●───────────────●───┐
    │                       │
    ●      [Image]          ●
    │                       │
    └───●───────────────●───┘
    
    ● = resize handles (corners)
```

---

#### 3.4.2 Moving Images

| Input | Action | Result |
|-------|--------|--------|
| Mouse | Click + drag | Move image |
| Touch | Touch + drag | Move image |
| Keyboard | Arrow keys (selected) | Nudge 1px |
| Keyboard | Shift + Arrow | Nudge 10px |

**Constraints:**
- Image cannot move completely outside canvas
- At least 10% of image must remain visible

---

#### 3.4.3 Resizing Images

| Input | Action | Result |
|-------|--------|--------|
| Mouse | Drag corner handle | Resize (maintain aspect ratio) |
| Mouse | Shift + drag | Resize (free aspect ratio) |
| Touch | Pinch gesture | Scale image |
| Scroll | Scroll wheel over image | Scale image |

**Constraints:**
| Constraint | Value |
|------------|-------|
| Minimum size | 50px (width or height) |
| Maximum size | 200% of canvas dimension |
| Aspect ratio | Maintained by default |

---

#### 3.4.4 Rotating Images

| Input | Action | Result |
|-------|--------|--------|
| Mouse | Drag rotation handle | Rotate freely |
| Touch | Two-finger twist | Rotate |
| Keyboard | R key (selected) | Rotate 90° clockwise |
| Keyboard | Shift + R | Rotate 90° counter-clockwise |

**Snap Behavior:**
- Rotation snaps at 0°, 90°, 180°, 270° when within 5° 
- Hold Alt/Option to disable snapping

---

#### 3.4.5 Deleting Images

| Location | Action | Result |
|----------|--------|--------|
| Image on canvas | Press Delete/Backspace (selected) | Remove image |
| Thumbnail strip | Click ✕ button | Remove image |
| Context menu | Right-click → Delete | Remove image |

**Behavior:**
- No confirmation dialog (fast workflow)
- Immediately removed from canvas and thumbnail strip
- Counter updates (e.g., "1/5 images")

---

### 3.5 Image Strip

**Purpose:** Show thumbnails of all added images with management options.

**UI:**
```
Images (3/5):
┌────────┐ ┌────────┐ ┌────────┐ ┌────────────────┐
│ [img1] │ │ [img2] │ │ [img3] │ │ [+ Add More]   │
│   ✕    │ │   ✕    │ │   ✕    │ │                │
└────────┘ └────────┘ └────────┘ └────────────────┘
    ●          ○          ○       ← Selected indicator
```

**Behavior:**
| Element | Action | Result |
|---------|--------|--------|
| Thumbnail | Click | Select image on canvas, scroll to it |
| ✕ button | Click | Remove image from canvas and strip |
| + Add More | Click | Open file picker |
| Counter | - | Updates in real-time |

**Constraints:**
- "+ Add More" hidden when 5 images reached
- Counter format: "X/5 images"

---

### 3.6 Editor Actions

**Cancel Button:**
| Scenario | Behavior |
|----------|----------|
| No changes made | Close popup |
| Changes made | Show confirmation "Discard changes?" |
| Confirm discard | Close popup, revert to previous state |
| Cancel discard | Return to editor |

**Done Button:**
| Scenario | Behavior |
|----------|----------|
| At least 1 image | Save state, close popup, show thumbnails on product page |
| No images | Close popup (same as cancel) |

---

### 3.7 File Upload Specifications

**Accepted Formats:**
| Format | MIME Type | Extension |
|--------|-----------|-----------|
| PNG | image/png | .png |
| JPEG | image/jpeg | .jpg, .jpeg |

**Constraints:**
| Constraint | Value | Error Message |
|------------|-------|---------------|
| Max file size | 10 MB | "Image must be smaller than 10MB" |
| Max images | 5 | (button hidden, no error) |
| Min dimensions | 50x50 px | "Image is too small" |
| Max dimensions | None | (will be scaled down) |

**Upload Flow:**
1. User selects file (picker or drag)
2. Client validates format and size
3. If valid: Upload to Convex storage
4. On upload complete: Add to canvas
5. If invalid: Show error toast, don't upload

---

### 3.8 Data Structure (Saved State)

```typescript
interface CustomizationState {
  type: "box" | "tote_bag";
  toteSide?: "front" | "front_back"; // Only for tote bags
  images: Array<{
    fileUrl: string;        // Convex storage URL
    position: {
      x: number;            // 0-100 (percentage from left)
      y: number;            // 0-100 (percentage from top)
    };
    scale: number;          // 0.1 - 2.0 (10% to 200%)
    rotation: number;       // 0 - 359 (degrees)
    zIndex: number;         // Stacking order
  }>;
}
```

---

## 4. Shopping Cart

### 4.1 Cart Overview

**Purpose:** Display items user intends to purchase, allow modifications.

**URL:** `/cart`

**UI - With Items:**
```
┌─────────────────────────────────────────────────────────────────┐
│  [Header]                                                       │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  Your Cart (3 items)                                            │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │ ┌────────┐                                                  ││
│  │ │[preview]│ Medium Box                              $27.00  ││
│  │ └────────┘ Size: Medium (+$5) · Color: Kraft                ││
│  │            Customization: 2 images                          ││
│  │            Quantity: [- 1 +]              [Remove]          ││
│  └─────────────────────────────────────────────────────────────┘│
│                                                                 │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │ ┌────────┐                                                  ││
│  │ │[preview]│ Large Tote Bag                          $18.00  ││
│  │ └────────┘ Size: Large (+$3) · Color: White                 ││
│  │            Customization: None                              ││
│  │            Quantity: [- 2 +]              [Remove]          ││
│  └─────────────────────────────────────────────────────────────┘│
│                                                                 │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │ Discount Code                                               ││
│  │ [________________] [Apply]                                  ││
│  │                                                             ││
│  │ ✓ SAVE10 applied (-$6.30)                                   ││
│  └─────────────────────────────────────────────────────────────┘│
│                                                                 │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │                                          Subtotal: $63.00   ││
│  │                                          Discount: -$6.30   ││
│  │                                          Tax: Calculated    ││
│  │                                          ──────────────     ││
│  │                                          Total: ~$56.70     ││
│  │                                                             ││
│  │                                    [Proceed to Checkout →]  ││
│  └─────────────────────────────────────────────────────────────┘│
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

**UI - Empty Cart:**
```
┌─────────────────────────────────────────────────────────────────┐
│                                                                 │
│                        🛒                                       │
│                                                                 │
│                   Your cart is empty                            │
│                                                                 │
│              [Continue Shopping →]                              │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

### 4.2 Cart Item Display

**Preview Thumbnail:**
- Shows customization preview if images exist
- Shows product image if no customization
- Clicking thumbnail opens read-only preview modal

**Configuration Summary:**
- Lists all selected options with price modifiers
- Format: "Field: Value (+$X)" 
- Omit modifier if $0

**Customization Indicator:**
- "X images" if customized
- "None" if not customized

---

### 4.3 Cart Item Actions

**Quantity Adjustment:**
| Action | Result |
|--------|--------|
| Click - | Decrease by 1 (min 1) |
| Click + | Increase by 1 (max 100) |
| Direct input | Validate 1-100 |
| Change quantity | Recalculate item and cart totals |

**Remove Item:**
| Action | Result |
|--------|--------|
| Click Remove | Immediately remove item |
| Item removed | Show undo toast for 5 seconds |
| Click Undo | Restore item |
| Toast expires | Item permanently removed |

**Undo Toast:**
```
┌─────────────────────────────────────────┐
│  Item removed  [Undo]              [✕]  │
└─────────────────────────────────────────┘
```

---

### 4.4 Discount Codes

**Purpose:** Apply Stripe coupon codes for discounts.

**UI States:**

*Empty:*
```
Discount Code
[________________] [Apply]
```

*Applied:*
```
Discount Code
✓ SAVE10 applied (-$6.30)        [Remove]
```

*Invalid:*
```
Discount Code
[WRONGCODE______] [Apply]
⚠️ Invalid discount code
```

**Behavior:**
| Action | Result |
|--------|--------|
| Enter code + Apply | Validate with Stripe |
| Valid code | Show success, update totals |
| Invalid code | Show error, clear input |
| Remove | Clear discount, update totals |

**Discount Types (Stripe):**
| Type | Display |
|------|---------|
| Percentage | "-X% (-$Y.YY)" |
| Fixed amount | "-$X.XX" |

---

### 4.5 Cart Summary

**Fields:**
| Field | Calculation |
|-------|-------------|
| Subtotal | Sum of all item totals |
| Discount | Calculated from coupon |
| Tax | "Calculated at checkout" (Stripe Tax) |
| Total | Subtotal - Discount (+ Tax TBD) |

**Proceed to Checkout:**
| Condition | Button State |
|-----------|--------------|
| Cart has items, user signed in | Enabled |
| Cart empty | Hidden (show empty state) |
| User not signed in | "Sign in to Checkout" → redirects to /sign-in |

---

### 4.6 Cart Persistence

**Storage:** Convex database (not localStorage)

**Behavior:**
| Scenario | Behavior |
|----------|----------|
| User signed in | Cart loaded from database |
| User signs out | Cart cleared from view |
| User signs back in | Cart restored |
| Product deactivated | Item removed, user notified |
| Price changed | Item updated to new price, user notified |

**Notification Toast (Price Changed):**
```
┌─────────────────────────────────────────┐
│  ⚠️ Price updated for "Medium Box"     │
│     $22.00 → $25.00                     │
└─────────────────────────────────────────┘
```

---

## 5. Checkout & Payment

### 5.1 Checkout Page

**Purpose:** Collect shipping address and initiate Stripe payment.

**URL:** `/checkout`

**Prerequisites:**
- User must be signed in
- Cart must have at least 1 item

**UI:**
```
┌─────────────────────────────────────────────────────────────────┐
│  [Header]                                                       │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  Checkout                                                       │
│                                                                 │
│  ┌────────────────────────────┐ ┌─────────────────────────────┐ │
│  │ Shipping Address           │ │ Order Summary               │ │
│  │                            │ │                             │ │
│  │ Full Name *                │ │ Medium Box × 1      $27.00  │ │
│  │ [____________________]     │ │ Large Tote × 2      $36.00  │ │
│  │                            │ │                             │ │
│  │ Address Line 1 *           │ │ ─────────────────────────── │ │
│  │ [____________________]     │ │ Subtotal            $63.00  │ │
│  │                            │ │ Discount (SAVE10)   -$6.30  │ │
│  │ Address Line 2             │ │ Tax                  $5.10  │ │
│  │ [____________________]     │ │ ─────────────────────────── │ │
│  │                            │ │ Total               $61.80  │ │
│  │ City *                     │ │                             │ │
│  │ [____________________]     │ │                             │ │
│  │                            │ │                             │ │
│  │ State *        ZIP *       │ │                             │ │
│  │ [________]    [_______]    │ │                             │ │
│  │                            │ │                             │ │
│  │ Phone *                    │ │                             │ │
│  │ [____________________]     │ │                             │ │
│  │                            │ │                             │ │
│  │ [Map Preview]              │ │                             │ │
│  │                            │ │                             │ │
│  └────────────────────────────┘ │                             │ │
│                                 │  [Pay $61.80 →]             │ │
│                                 └─────────────────────────────┘ │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

### 5.2 Address Form

**Fields:**

| Field | Required | Validation |
|-------|----------|------------|
| Full Name | Yes | Min 2 characters |
| Address Line 1 | Yes | Min 5 characters |
| Address Line 2 | No | - |
| City | Yes | Min 2 characters |
| State | Yes | Valid US state (dropdown) |
| ZIP Code | Yes | 5 digits (XXXXX) or 9 digits (XXXXX-XXXX) |
| Phone | Yes | Valid US phone format |

**Address Autocomplete:**
- Integrated with Photon geocoding API
- User types → suggestions appear
- User selects suggestion → fields auto-populate
- Manual entry always allowed

**Autocomplete UI:**
```
Address Line 1 *
[123 Main Str...]
┌─────────────────────────────────────────┐
│ 123 Main Street, New York, NY 10001    │
│ 123 Main Street, Boston, MA 02108      │
│ 123 Main Street, Chicago, IL 60601     │
└─────────────────────────────────────────┘
```

**US Only Validation:**
- Only US addresses accepted
- Non-US suggestions filtered out
- Error if address cannot be validated as US

**Map Preview:**
- Small Leaflet map showing address location
- Updates as address is entered
- Confirms to user their address is correct

---

### 5.3 Order Summary

**Display:**
- List of cart items (product name, quantity, line total)
- Subtotal
- Discount (if applied)
- Tax (calculated by Stripe Tax)
- Grand total

**Tax Calculation:**
- Uses Stripe Tax automatic calculation
- Based on shipping address
- Displayed before payment

---

### 5.4 Payment Flow

**Pay Button States:**
| State | Button |
|-------|--------|
| Form valid | "Pay $XX.XX" (enabled) |
| Form invalid | "Pay $XX.XX" (disabled) |
| Processing | "Processing..." (disabled, spinner) |

**Flow:**
1. User clicks "Pay $XX.XX"
2. Show full-page loading overlay
3. Create Stripe Checkout Session (server-side)
4. Redirect to Stripe Checkout
5. User completes payment on Stripe
6. Stripe redirects to success or cancel URL

**Stripe Checkout Session Data:**
```typescript
{
  line_items: [/* cart items */],
  mode: "payment",
  automatic_tax: { enabled: true },
  discounts: [{ coupon: "SAVE10" }], // if applied
  shipping_address_collection: { allowed_countries: ["US"] },
  customer_email: user.email,
  success_url: "/checkout/success?session_id={CHECKOUT_SESSION_ID}",
  cancel_url: "/cart",
  metadata: {
    orderId: "pending_order_id",
    userId: user.id,
  }
}
```

---

### 5.5 Success Page

**Purpose:** Confirm order placement after successful payment.

**URL:** `/checkout/success?session_id=xxx`

**UI:**
```
┌─────────────────────────────────────────────────────────────────┐
│  [Header]                                                       │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│                          ✓                                      │
│                                                                 │
│                   Thank you for your order!                     │
│                                                                 │
│              Order #ORD-2024-001234 confirmed                   │
│                                                                 │
│         A confirmation email has been sent to                   │
│                  john@example.com                               │
│                                                                 │
│                  [View Order Details]                           │
│                  [Continue Shopping]                            │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

**Backend Processing (Webhook):**
1. Stripe sends `checkout.session.completed` webhook
2. Verify webhook signature
3. Create order in database with status "pending"
4. Clear user's cart
5. Send confirmation email to customer

---

### 5.6 Cancel / Failure

**Cancel URL:** `/cart`

**Behavior:**
- User clicks "Back" on Stripe Checkout
- Redirected to cart page
- Cart still intact
- No order created

**Payment Failure:**
- Handled by Stripe Checkout
- User sees error on Stripe page
- Can retry with different payment method

---

## 6. User Dashboard

### 6.1 Dashboard Overview

**Purpose:** Central hub for customer account management.

**URL:** `/dashboard`

**UI:**
```
┌─────────────────────────────────────────────────────────────────┐
│  [Header]                                                       │
├──────────────┬──────────────────────────────────────────────────┤
│              │                                                  │
│  Dashboard   │  Welcome back, John!                             │
│  ──────────  │                                                  │
│  Overview    │  ┌─────────────────┐ ┌─────────────────┐         │
│  Orders      │  │ 📦 5 Orders     │ │ 🎨 3 Saved      │         │
│  Designs     │  │                 │ │    Designs      │         │
│              │  │ [View All →]    │ │ [View All →]    │         │
│              │  └─────────────────┘ └─────────────────┘         │
│              │                                                  │
│              │  Recent Orders                                   │
│              │  ┌───────────────────────────────────────────┐   │
│              │  │ #ORD-001234 · Dec 15 · $61.80 · Pending  │   │
│              │  └───────────────────────────────────────────┘   │
│              │  ┌───────────────────────────────────────────┐   │
│              │  │ #ORD-001200 · Dec 10 · $45.00 · Delivered│   │
│              │  └───────────────────────────────────────────┘   │
│              │                                                  │
└──────────────┴──────────────────────────────────────────────────┘
```

**Sidebar Navigation:**
| Item | URL | Description |
|------|-----|-------------|
| Overview | /dashboard | Summary stats and recent activity |
| Orders | /dashboard/orders | Full order history |
| Designs | /dashboard/designs | Saved designs management |

---

## 7. Saved Designs

### 7.1 Designs List

**Purpose:** View and manage saved product configurations.

**URL:** `/dashboard/designs`

**UI:**
```
┌─────────────────────────────────────────────────────────────────┐
│  [Dashboard Sidebar]  │  My Saved Designs                       │
│                       │                                         │
│                       │  ┌───────────┐ ┌───────────┐ ┌─────────┐│
│                       │  │ [preview] │ │ [preview] │ │[preview]││
│                       │  │           │ │           │ │         ││
│                       │  │"Logo Box" │ │"Event Bag"│ │"Gift"   ││
│                       │  │ Box · Med │ │ Tote · Lg │ │ Box · S ││
│                       │  │ $27.00    │ │ $18.00    │ │ $22.00  ││
│                       │  │           │ │           │ │         ││
│                       │  │[Reorder]  │ │[Reorder]  │ │[Reorder]││
│                       │  │[⋮ More]   │ │[⋮ More]   │ │[⋮ More] ││
│                       │  └───────────┘ └───────────┘ └─────────┘│
│                       │                                         │
│                       │  Showing 3 of 3 designs                 │
│                       │                                         │
└───────────────────────┴─────────────────────────────────────────┘
```

**Design Card Contents:**
- Customization preview (or product image if no customization)
- User-given name
- Product type + size/main option
- Calculated price
- Action buttons

---

### 7.2 Design Actions

**Reorder Button:**
| Step | Action |
|------|--------|
| 1 | Click "Reorder" |
| 2 | Add design to cart with saved configuration |
| 3 | Redirect to /cart |
| 4 | User proceeds to checkout |

**More Menu (⋮):**
```
┌─────────────────┐
│ ✏️ Rename       │
│ 📋 Duplicate    │
│ 🗑️ Delete       │
└─────────────────┘
```

**Rename:**
| Step | Action |
|------|--------|
| 1 | Opens inline edit or modal |
| 2 | User types new name |
| 3 | Press Enter or click Save |
| 4 | Name updated |

**Duplicate:**
| Step | Action |
|------|--------|
| 1 | Click Duplicate |
| 2 | Creates copy with name "[Original] (Copy)" |
| 3 | New design appears in list |
| 4 | Success toast shown |

**Delete:**
| Step | Action |
|------|--------|
| 1 | Click Delete |
| 2 | Confirmation modal appears |
| 3 | User confirms |
| 4 | Design permanently removed |
| 5 | Success toast shown |

**Delete Confirmation Modal:**
```
┌─────────────────────────────────────────┐
│                                         │
│  Delete "Logo Box"?                     │
│                                         │
│  This action cannot be undone.          │
│                                         │
│  [Cancel]              [Delete]         │
│                                         │
└─────────────────────────────────────────┘
```

---

### 7.3 Saving Designs

**Trigger:** User must explicitly save after configuring product.

**Save Flow:**
1. User configures product on product page
2. User adds images in customization editor
3. User clicks "Save Design" button (below Add to Cart)
4. Modal prompts for design name
5. User enters name, clicks Save
6. Design saved to database
7. Success toast with link to dashboard

**Save Design Modal:**
```
┌─────────────────────────────────────────┐
│                                         │
│  Save This Design                       │
│                                         │
│  Name your design:                      │
│  [My Custom Box____________]            │
│                                         │
│  [Cancel]              [Save Design]    │
│                                         │
└─────────────────────────────────────────┘
```

**Saved Design Data:**
```typescript
{
  userId: "user_123",
  productId: "product_456",
  name: "My Custom Box",
  selectedFields: [
    { fieldId: "field_1", fieldName: "Size", selectedValue: "Medium", priceModifier: 500 },
    { fieldId: "field_2", fieldName: "Color", selectedValue: "Kraft", priceModifier: 0 },
  ],
  customization: {
    type: "box",
    images: [/* image data */],
  },
  totalPrice: 2700, // $27.00
  createdAt: 1702656000000,
}
```

---

### 7.4 Edge Cases

| Scenario | Behavior |
|----------|----------|
| Product deactivated | Show warning badge, disable Reorder, show "Product unavailable" |
| Product price changed | Show warning badge, display old vs new price |
| Max designs reached (50) | Show error "Maximum saved designs reached. Delete some to save more." |
| No saved designs | Show empty state with "Configure a product to save a design" |

---

## 8. Order Tracking

### 8.1 Orders List

**Purpose:** View all past orders with status.

**URL:** `/dashboard/orders`

**UI:**
```
┌─────────────────────────────────────────────────────────────────┐
│  [Dashboard Sidebar]  │  My Orders                              │
│                       │                                         │
│                       │  ┌─────────────────────────────────────┐│
│                       │  │ #ORD-2024-001234                    ││
│                       │  │ December 15, 2024 · 3 items         ││
│                       │  │                                     ││
│                       │  │ Status: 🟡 Pending                  ││
│                       │  │ Total: $61.80                       ││
│                       │  │                                     ││
│                       │  │                    [View Details →] ││
│                       │  └─────────────────────────────────────┘│
│                       │                                         │
│                       │  ┌─────────────────────────────────────┐│
│                       │  │ #ORD-2024-001200                    ││
│                       │  │ December 10, 2024 · 1 item          ││
│                       │  │                                     ││
│                       │  │ Status: ✅ Delivered                ││
│                       │  │ Total: $45.00                       ││
│                       │  │                                     ││
│                       │  │                    [View Details →] ││
│                       │  └─────────────────────────────────────┘│
│                       │                                         │
└───────────────────────┴─────────────────────────────────────────┘
```

**Order Status Colors:**
| Status | Icon | Color |
|--------|------|-------|
| Pending | 🟡 | Yellow |
| Accepted | 🟢 | Green |
| Sent to Manufacturer | 🔵 | Blue |
| Delivered | ✅ | Green check |
| Cancelled | 🔴 | Red |

---

### 8.2 Order Details

**Purpose:** View complete order information.

**URL:** `/dashboard/orders/[id]`

**UI:**
```
┌─────────────────────────────────────────────────────────────────┐
│  [Dashboard Sidebar]  │  Order #ORD-2024-001234                 │
│                       │  ← Back to Orders                       │
│                       │                                         │
│                       │  Status: 🟢 Accepted                    │
│                       │  Placed: December 15, 2024 at 2:30 PM   │
│                       │                                         │
│                       │  ─────────────────────────────────────  │
│                       │                                         │
│                       │  Items                                  │
│                       │  ┌─────────────────────────────────────┐│
│                       │  │ [img] Medium Box × 1        $27.00  ││
│                       │  │       Size: Medium (+$5)            ││
│                       │  │       Color: Kraft                  ││
│                       │  │       Customization: 2 images       ││
│                       │  └─────────────────────────────────────┘│
│                       │  ┌─────────────────────────────────────┐│
│                       │  │ [img] Large Tote × 2        $36.00  ││
│                       │  │       Size: Large (+$3)             ││
│                       │  │       Customization: None           ││
│                       │  └─────────────────────────────────────┘│
│                       │                                         │
│                       │  ─────────────────────────────────────  │
│                       │                                         │
│                       │  Shipping Address                       │
│                       │  John Doe                               │
│                       │  123 Main Street                        │
│                       │  New York, NY 10001                     │
│                       │  (555) 123-4567                         │
│                       │                                         │
│                       │  ─────────────────────────────────────  │
│                       │                                         │
│                       │  Payment                                │
│                       │  Subtotal:          $63.00              │
│                       │  Discount (SAVE10): -$6.30              │
│                       │  Tax:                $5.10              │
│                       │  Total:             $61.80              │
│                       │                                         │
│                       │  ─────────────────────────────────────  │
│                       │                                         │
│                       │  Timeline                               │
│                       │  ● Dec 15, 2:30 PM - Order placed       │
│                       │  ● Dec 15, 3:45 PM - Order accepted     │
│                       │                                         │
└───────────────────────┴─────────────────────────────────────────┘
```

**Timeline Events:**
| Event | Shown When |
|-------|------------|
| Order placed | Always |
| Order accepted | Status ≥ accepted |
| Sent to manufacturer | Status ≥ sent_to_manufacturer |
| Delivered | Status = delivered |
| Cancelled | Status = cancelled (with refund info) |

---

## 9. Admin: Product Management

### 9.1 Products List

**Purpose:** View and manage all products.

**URL:** `/admin/products`

**UI:**
```
┌─────────────────────────────────────────────────────────────────┐
│  [Admin Header]                                                 │
├──────────────┬──────────────────────────────────────────────────┤
│              │                                                  │
│  Dashboard   │  Products                      [+ Add Product]   │
│  Orders      │                                                  │
│  Products    │  ┌─────────────────────────────────────────────┐ │
│  Settings    │  │ Name          │ Type │ Price  │ Status │ ⚙️ │ │
│              │  ├───────────────┼──────┼────────┼────────┼────┤ │
│              │  │ Small Box     │ Box  │ $15.00 │ Active │ ⚙️ │ │
│              │  │ Medium Box    │ Box  │ $22.00 │ Active │ ⚙️ │ │
│              │  │ Large Box     │ Box  │ $30.00 │ Draft  │ ⚙️ │ │
│              │  │ Small Tote    │ Tote │ $12.00 │ Active │ ⚙️ │ │
│              │  │ Large Tote    │ Tote │ $18.00 │ Active │ ⚙️ │ │
│              │  └─────────────────────────────────────────────┘ │
│              │                                                  │
└──────────────┴──────────────────────────────────────────────────┘
```

**Table Actions (⚙️):**
```
┌─────────────────┐
│ ✏️ Edit         │
│ 👁️ View (public)│
│ 📋 Duplicate    │
│ ─────────────── │
│ 🟢 Activate     │ (or 🔴 Deactivate)
└─────────────────┘
```

---

### 9.2 Product Editor

**Purpose:** Create or edit a product.

**URL:** `/admin/products/new` or `/admin/products/[id]`

**UI:**
```
┌─────────────────────────────────────────────────────────────────┐
│  [Admin Sidebar]  │  Edit Product                  [Save] [✕]   │
│                   │                                             │
│                   │  Basic Information                          │
│                   │  ─────────────────────────────────────────  │
│                   │                                             │
│                   │  Name (English) *                           │
│                   │  [Medium Box_______________________]        │
│                   │                                             │
│                   │  Name (Spanish) *                           │
│                   │  [Caja Mediana_____________________]        │
│                   │                                             │
│                   │  Description (English)                      │
│                   │  [Perfect for medium-sized gifts...]        │
│                   │                                             │
│                   │  Description (Spanish)                      │
│                   │  [Perfecto para regalos medianos...]        │
│                   │                                             │
│                   │  Type *                                     │
│                   │  ○ Box    ● Tote Bag                        │
│                   │                                             │
│                   │  Base Price (USD) *                         │
│                   │  [$] [22.00_____]                           │
│                   │                                             │
│                   │  Product Images                             │
│                   │  [img1] [img2] [img3] [+ Add]               │
│                   │                                             │
│                   │  Status                                     │
│                   │  ● Active  ○ Draft                          │
│                   │                                             │
│                   │  ─────────────────────────────────────────  │
│                   │                                             │
│                   │  Dynamic Fields               [+ Add Field] │
│                   │  (See Section 10)                           │
│                   │                                             │
└───────────────────┴─────────────────────────────────────────────┘
```

**Validation:**
| Field | Rules |
|-------|-------|
| Name (EN) | Required, 1-100 chars |
| Name (ES) | Required, 1-100 chars |
| Description | Optional, max 1000 chars |
| Type | Required |
| Base Price | Required, > 0, max 2 decimals |
| Images | At least 1 required |

---

### 9.3 Product Images

**Upload:**
- Drag and drop or click to upload
- Accepts PNG, JPG, WebP
- Max 5MB per image
- Max 10 images per product

**Ordering:**
- Drag to reorder
- First image = main product image

**Deletion:**
- Click ✕ on image
- Confirm deletion
- At least 1 image must remain

---

## 10. Admin: Dynamic Fields

### 10.1 Fields List

**Location:** Within Product Editor page

**UI:**
```
Dynamic Fields                                    [+ Add Field]

┌───────────────────────────────────────────────────────────────┐
│ ≡ 1. Size (Button Group) [Required]            [Edit] [🗑️]   │
│     Options: Small, Medium (+$5), Large (+$10)                │
└───────────────────────────────────────────────────────────────┘
┌───────────────────────────────────────────────────────────────┐
│ ≡ 2. Color (Select)                            [Edit] [🗑️]   │
│     Options: White, Kraft, Black                              │
└───────────────────────────────────────────────────────────────┘
┌───────────────────────────────────────────────────────────────┐
│ ≡ 3. Extras (Collapsible, Multiselect)         [Edit] [🗑️]   │
│     Options: Handle (+$2), Window (+$3)                       │
└───────────────────────────────────────────────────────────────┘

≡ = drag handle for reordering
```

**Reordering:**
- Drag ≡ handle to reorder
- Order determines display sequence on product page

---

### 10.2 Field Editor Modal

**Purpose:** Create or edit a dynamic field.

**UI:**
```
┌─────────────────────────────────────────────────────────────────┐
│  Add Field                                                 [X]  │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  Field Name (English) *                                         │
│  [Size________________________]                                 │
│                                                                 │
│  Field Name (Spanish) *                                         │
│  [Tamaño_____________________]                                  │
│                                                                 │
│  Field Type *                                                   │
│  [Select (dropdown) ▼]                                          │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │ Select (dropdown)              - Single choice dropdown     ││
│  │ Button Group                   - Single choice buttons      ││
│  │ Multiselect (checkboxes)       - Multiple choices           ││
│  │ Collapsible Section            - Expandable with checkboxes ││
│  │ Single Checkbox                - Toggle on/off              ││
│  │ Number Input                   - Numeric value              ││
│  └─────────────────────────────────────────────────────────────┘│
│                                                                 │
│  Required                                                       │
│  [✓] This field must be selected before checkout                │
│                                                                 │
│  ─────────────────────────────────────────────────────────────  │
│                                                                 │
│  Options                                          [+ Add Option]│
│                                                                 │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │ Label (EN): [Small____]  Label (ES): [Pequeño_]             ││
│  │ Price Modifier: [$] [0.00___]                         [🗑️] ││
│  └─────────────────────────────────────────────────────────────┘│
│  ┌─────────────────────────────────────────────────────────────┐│
│  │ Label (EN): [Medium___]  Label (ES): [Mediano_]             ││
│  │ Price Modifier: [$] [5.00___]                         [🗑️] ││
│  └─────────────────────────────────────────────────────────────┘│
│  ┌─────────────────────────────────────────────────────────────┐│
│  │ Label (EN): [Large____]  Label (ES): [Grande__]             ││
│  │ Price Modifier: [$] [10.00__]                         [🗑️] ││
│  └─────────────────────────────────────────────────────────────┘│
│                                                                 │
├─────────────────────────────────────────────────────────────────┤
│  [Cancel]                                        [Save Field]   │
└─────────────────────────────────────────────────────────────────┘
```

---

### 10.3 Field Type Specifics

**Number Input Additional Settings:**
```
Minimum Value: [1___]
Maximum Value: [100_]
Step: [1___]
Price Modifier (per unit): [$] [1.00___]

Example: If user enters 5 and modifier is $1.00, total modifier = $5.00
```

**Single Checkbox:**
```
Checkbox Label (EN): [Add gift wrapping_____]
Checkbox Label (ES): [Añadir envoltura______]
Price Modifier: [$] [3.00___]
```

---

### 10.4 Field Validation

| Field | Rules |
|-------|-------|
| Name (EN/ES) | Required, 1-50 chars |
| Type | Required |
| Options | At least 1 for select/button/multiselect types |
| Price Modifier | Number, can be negative, max 2 decimals |
| Min/Max (number) | Min < Max |

---

## 11. Admin: Order Management

### 11.1 Orders Dashboard

**Purpose:** Overview of order statistics and alerts.

**URL:** `/admin`

**UI:**
```
┌─────────────────────────────────────────────────────────────────┐
│  [Admin Sidebar]  │  Dashboard                                  │
│                   │                                             │
│                   │  ┌─────────┐ ┌─────────┐ ┌─────────┐        │
│                   │  │ 🔔 5    │ │ 📦 23   │ │ $2,450  │        │
│                   │  │ Pending │ │ Total   │ │ Revenue │        │
│                   │  │ Orders  │ │ Orders  │ │ (Month) │        │
│                   │  └─────────┘ └─────────┘ └─────────┘        │
│                   │                                             │
│                   │  Pending Orders (Requires Action)           │
│                   │  ┌─────────────────────────────────────────┐│
│                   │  │ #ORD-001234 · John Doe · $61.80 · 2h ago││
│                   │  │                           [View →]      ││
│                   │  └─────────────────────────────────────────┘│
│                   │  ┌─────────────────────────────────────────┐│
│                   │  │ #ORD-001235 · Jane Smith · $45.00 · 1h  ││
│                   │  │                           [View →]      ││
│                   │  └─────────────────────────────────────────┘│
│                   │                                             │
└───────────────────┴─────────────────────────────────────────────┘
```

**New Order Notification:**
- Sound plays when new order arrives
- Badge on sidebar updates
- Pending orders list updates in real-time

---

### 11.2 Orders List

**Purpose:** View and filter all orders.

**URL:** `/admin/orders`

**UI:**
```
┌─────────────────────────────────────────────────────────────────┐
│  [Admin Sidebar]  │  Orders                                     │
│                   │                                             │
│                   │  Filter: [All ▼] [Pending] [Accepted] ...   │
│                   │  Search: [____________________] [🔍]        │
│                   │                                             │
│                   │  ┌─────────────────────────────────────────┐│
│                   │  │ Order      │ Customer  │ Total │ Status ││
│                   │  ├────────────┼───────────┼───────┼────────┤│
│                   │  │ ORD-001236 │ Bob W.    │ $89   │ 🟡 Pend││
│                   │  │ ORD-001235 │ Jane S.   │ $45   │ 🟢 Acc ││
│                   │  │ ORD-001234 │ John D.   │ $62   │ 🔵 Sent││
│                   │  │ ORD-001233 │ Alice B.  │ $120  │ ✅ Del ││
│                   │  │ ORD-001232 │ Mike R.   │ $33   │ 🔴 Can ││
│                   │  └─────────────────────────────────────────┘│
│                   │                                             │
│                   │  Showing 1-20 of 156    [← Prev] [Next →]   │
│                   │                                             │
└───────────────────┴─────────────────────────────────────────────┘
```

**Filters:**
| Filter | Behavior |
|--------|----------|
| All | Show all orders |
| Pending | Status = pending |
| Accepted | Status = accepted |
| Sent | Status = sent_to_manufacturer |
| Delivered | Status = delivered |
| Cancelled | Status = cancelled |

**Search:**
- Search by order number, customer name, or email
- Debounced (300ms)

**Pagination:**
- 20 orders per page
- Standard prev/next navigation

---

### 11.3 Order Detail (Admin)

**Purpose:** View order details and take actions.

**URL:** `/admin/orders/[id]`

**UI:**
```
┌─────────────────────────────────────────────────────────────────┐
│  [Admin Sidebar]  │  Order #ORD-2024-001234                     │
│                   │  ← Back to Orders                           │
│                   │                                             │
│                   │  ┌─────────────────────────────────────────┐│
│                   │  │ Status: 🟡 Pending                      ││
│                   │  │                                         ││
│                   │  │ [✓ Accept]  [✕ Cancel & Refund]         ││
│                   │  └─────────────────────────────────────────┘│
│                   │                                             │
│                   │  Customer                                   │
│                   │  ─────────────────────────────────────────  │
│                   │  John Doe                                   │
│                   │  john@example.com                           │
│                   │                                             │
│                   │  Shipping Address                           │
│                   │  ─────────────────────────────────────────  │
│                   │  123 Main Street                            │
│                   │  New York, NY 10001                         │
│                   │  (555) 123-4567                             │
│                   │                                             │
│                   │  Items                                      │
│                   │  ─────────────────────────────────────────  │
│                   │  ┌─────────────────────────────────────────┐│
│                   │  │ [preview] Medium Box × 1                ││
│                   │  │           Size: Medium (+$5)            ││
│                   │  │           Color: Kraft                  ││
│                   │  │           Customization: 2 images       ││
│                   │  │                                         ││
│                   │  │           [⬇️ Download Images]          ││
│                   │  │                              $27.00     ││
│                   │  └─────────────────────────────────────────┘│
│                   │                                             │
│                   │  Payment Summary                            │
│                   │  ─────────────────────────────────────────  │
│                   │  Subtotal:          $63.00                  │
│                   │  Discount (SAVE10): -$6.30                  │
│                   │  Tax:                $5.10                  │
│                   │  Total:             $61.80                  │
│                   │                                             │
│                   │  Timeline                                   │
│                   │  ─────────────────────────────────────────  │
│                   │  ● Dec 15, 2:30 PM - Order placed           │
│                   │                                             │
└───────────────────┴─────────────────────────────────────────────┘
```

---

### 11.4 Order Actions

**Action Buttons by Status:**

| Current Status | Available Actions |
|----------------|-------------------|
| Pending | Accept, Cancel & Refund |
| Accepted | Send to Manufacturer, Cancel & Refund |
| Sent to Manufacturer | Mark Delivered, Cancel & Refund |
| Delivered | (none) |
| Cancelled | (none) |

---

#### 11.4.1 Accept Order

**Trigger:** Click "Accept" button

**Behavior:**
1. Status changes to "accepted"
2. Timeline entry added
3. Customer receives email notification
4. Action buttons update

**No confirmation needed** (non-destructive)

---

#### 11.4.2 Cancel & Refund

**Trigger:** Click "Cancel & Refund" button

**Confirmation Modal:**
```
┌─────────────────────────────────────────────────────────────────┐
│                                                                 │
│  Cancel Order #ORD-2024-001234?                                 │
│                                                                 │
│  This will:                                                     │
│  • Issue a full refund of $61.80 to the customer               │
│  • Send a cancellation email to the customer                    │
│  • This action cannot be undone                                 │
│                                                                 │
│  Reason for cancellation: *                                     │
│  [Out of stock________________________]                         │
│                                                                 │
│  [Keep Order]                    [Cancel & Refund]              │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

**Behavior:**
1. Admin enters reason (required)
2. Clicks "Cancel & Refund"
3. Stripe refund API called
4. Status changes to "cancelled"
5. Reason and refund ID stored
6. Customer receives cancellation email with reason
7. Timeline entry added

---

#### 11.4.3 Send to Manufacturer

**Trigger:** Click "Send to Manufacturer" button

**Behavior:**
1. Generate manufacturer email with:
   - Order number
   - Item details
   - Configuration details
   - Downloadable image links
   - Shipping address
2. Send email to configured manufacturer address
3. Status changes to "sent_to_manufacturer"
4. Customer receives "Order in Production" email
5. Timeline entry added

**No confirmation needed** (reversible by cancelling)

---

#### 11.4.4 Mark Delivered

**Trigger:** Click "Mark Delivered" button

**Behavior:**
1. Status changes to "delivered"
2. Customer receives delivery confirmation email
3. Timeline entry added
4. No further actions available

**No confirmation needed**

---

### 11.5 Download Images

**Location:** Each order item with customization

**Trigger:** Click "Download Images" button

**Behavior:**
- Downloads ZIP file containing all images for that item
- File named: `order-{number}-item-{index}-images.zip`
- Images are original uploaded files (not previews)

---

## 12. Admin: Settings

### 12.1 Settings Page

**Purpose:** Configure system-wide settings.

**URL:** `/admin/settings`

**UI:**
```
┌─────────────────────────────────────────────────────────────────┐
│  [Admin Sidebar]  │  Settings                                   │
│                   │                                             │
│                   │  Manufacturer                               │
│                   │  ─────────────────────────────────────────  │
│                   │                                             │
│                   │  Email Address *                            │
│                   │  [manufacturer@supplier.com_______]         │
│                   │                                             │
│                   │  [Test Email]  (Sends test to this address) │
│                   │                                             │
│                   │  ─────────────────────────────────────────  │
│                   │                                             │
│                   │  Notifications                              │
│                   │  ─────────────────────────────────────────  │
│                   │                                             │
│                   │  [✓] Play sound on new order                │
│                   │                                             │
│                   │  ─────────────────────────────────────────  │
│                   │                                             │
│                   │                                    [Save]   │
│                   │                                             │
└───────────────────┴─────────────────────────────────────────────┘
```

---

## 13. Email Notifications

### 13.1 Email Templates

#### 13.1.1 Order Placed (Customer)

**Trigger:** After successful Stripe payment

**Subject:** `Order #{orderNumber} Confirmed`

**Content:**
```
Hi {customerName},

Thank you for your order!

Order Number: #{orderNumber}
Date: {orderDate}

Items:
{foreach item}
• {productName} × {quantity} - ${itemTotal}
  {configurationSummary}
{/foreach}

Subtotal: ${subtotal}
Discount: -${discount}
Tax: ${tax}
Total: ${total}

Shipping to:
{shippingAddress}

We'll notify you when your order ships.

Questions? Reply to this email.
```

---

#### 13.1.2 Order Accepted (Customer)

**Trigger:** Admin clicks "Accept"

**Subject:** `Order #{orderNumber} - Confirmed & Processing`

**Content:**
```
Hi {customerName},

Great news! Your order #{orderNumber} has been confirmed and is being prepared.

We'll update you when it's on its way to the manufacturer.

Thank you for your patience!
```

---

#### 13.1.3 Order Sent to Manufacturer (Customer)

**Trigger:** Admin clicks "Send to Manufacturer"

**Subject:** `Order #{orderNumber} - In Production`

**Content:**
```
Hi {customerName},

Your order #{orderNumber} is now in production!

We'll notify you once it's been shipped.

Estimated delivery: 5-7 business days

Thank you for your order!
```

---

#### 13.1.4 Order Delivered (Customer)

**Trigger:** Admin clicks "Mark Delivered"

**Subject:** `Order #{orderNumber} - Delivered!`

**Content:**
```
Hi {customerName},

Your order #{orderNumber} has been delivered!

We hope you love your {productSummary}.

Questions or issues? Reply to this email.

Thank you for shopping with us!
```

---

#### 13.1.5 Order Cancelled (Customer)

**Trigger:** Admin clicks "Cancel & Refund"

**Subject:** `Order #{orderNumber} - Cancelled`

**Content:**
```
Hi {customerName},

Your order #{orderNumber} has been cancelled.

Reason: {cancellationReason}

A refund of ${refundAmount} has been issued to your original payment method.
Please allow 5-10 business days for the refund to appear.

We apologize for any inconvenience.

Questions? Reply to this email.
```

---

#### 13.1.6 Manufacturer Order

**Trigger:** Admin clicks "Send to Manufacturer"

**Subject:** `New Order - #{orderNumber}`

**Content:**
```
New order received:

Order Number: #{orderNumber}
Order Date: {orderDate}

Customer: {customerName}
Shipping Address:
{shippingAddress}

Items:
{foreach item}
─────────────────────────────────────
Product: {productName}
Type: {productType}
Quantity: {quantity}

Configuration:
{foreach field}
• {fieldName}: {fieldValue}
{/foreach}

Customization Images:
{if hasImages}
Download: {downloadLink}
(Link expires in 30 days)
{else}
No customization
{/if}
─────────────────────────────────────
{/foreach}

Please confirm receipt of this order.
```

---

## 14. Authentication

### 14.1 Sign In

**URL:** `/sign-in`

**Method:** Clerk hosted component

**Flow:**
1. User clicks "Sign In" in header
2. Redirected to /sign-in
3. Clerk sign-in UI displayed
4. User signs in (email, Google, etc.)
5. Redirected to previous page or dashboard

---

### 14.2 Sign Up

**URL:** `/sign-up`

**Method:** Clerk hosted component

**Flow:**
1. User clicks "Sign Up" link
2. Clerk sign-up UI displayed
3. User creates account
4. Email verification (if configured)
5. Redirected to dashboard

---

### 14.3 Protected Routes

| Route Pattern | Access |
|---------------|--------|
| `/dashboard/*` | Signed-in users only |
| `/checkout` | Signed-in users only |
| `/admin/*` | Admins only |

**Unauthorized Access:**
- Redirect to /sign-in with return URL
- After sign-in, redirect back to intended page

---

### 14.4 Admin Detection

**Method:** Clerk metadata or Convex roles table

**Option A - Clerk Metadata:**
```typescript
// In Clerk dashboard, set publicMetadata.role = "admin"
const isAdmin = user.publicMetadata.role === "admin";
```

**Option B - Convex Table:**
```typescript
// admins table with userId field
const admin = await ctx.db
  .query("admins")
  .filter((q) => q.eq(q.field("userId"), userId))
  .first();
const isAdmin = !!admin;
```

---

## 15. Internationalization

### 15.1 Language Switching

**Location:** Header (all pages)

**UI:**
```
[EN ▼]
┌──────┐
│ EN   │ ← Current (checked)
│ ES   │
└──────┘
```

**Behavior:**
| Action | Result |
|--------|--------|
| Click language | Switch immediately |
| Persist | Store in localStorage |
| Default | Browser language or English |
| URL | No URL change (same URL, different language) |

---

### 15.2 Translated Content

**Static Content (Code):**
- All UI labels, buttons, messages
- Stored in `/i18n/en.json` and `/i18n/es.json`

**Dynamic Content (Database):**
| Entity | Translated Fields |
|--------|-------------------|
| Product | name, description |
| Dynamic Field | name |
| Field Option | label |

**Admin Interface:**
- English only (not translated)
- Admin enters both EN and ES values for products/fields

---

### 15.3 Date/Number Formatting

**Dates:**
```typescript
// Use Intl.DateTimeFormat
new Intl.DateTimeFormat(locale, {
  year: 'numeric',
  month: 'long',
  day: 'numeric'
}).format(date);

// EN: "December 15, 2024"
// ES: "15 de diciembre de 2024"
```

**Numbers/Currency:**
```typescript
// Use Intl.NumberFormat
new Intl.NumberFormat(locale, {
  style: 'currency',
  currency: 'USD'
}).format(amount);

// EN: "$15.00"
// ES: "15,00 $"
```

---

## Appendix: Error Messages

### Validation Errors

| Context | Error Message (EN) | Error Message (ES) |
|---------|-------------------|-------------------|
| Required field empty | "This field is required" | "Este campo es obligatorio" |
| Invalid email | "Please enter a valid email" | "Por favor ingresa un correo válido" |
| Invalid phone | "Please enter a valid phone number" | "Por favor ingresa un teléfono válido" |
| Invalid ZIP | "Please enter a valid ZIP code" | "Por favor ingresa un código postal válido" |
| Quantity too low | "Minimum quantity is 1" | "La cantidad mínima es 1" |
| Quantity too high | "Maximum quantity is 100" | "La cantidad máxima es 100" |
| Image too large | "Image must be smaller than 10MB" | "La imagen debe ser menor de 10MB" |
| Invalid file type | "Only PNG and JPG files accepted" | "Solo se aceptan archivos PNG y JPG" |
| Max images reached | "Maximum 5 images allowed" | "Máximo 5 imágenes permitidas" |

### System Errors

| Context | Error Message |
|---------|---------------|
| Network error | "Connection error. Please try again." |
| Payment failed | "Payment could not be processed. Please try again." |
| Product unavailable | "This product is no longer available." |
| Session expired | "Your session has expired. Please sign in again." |
| Generic error | "Something went wrong. Please try again." |

---

## Document Version

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | Dec 2024 | - | Initial specification |

---

> This document serves as the single source of truth for all features. Any changes must be documented here before implementation.
