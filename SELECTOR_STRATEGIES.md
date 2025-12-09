# Selector Strategies Guide

This guide explains the selector generation strategies used by PainAI Test Recorder and how to configure them.

## Overview

PainAI uses a **priority-based selector system** inspired by Playwright best practices. When recording an interaction, the extension tries multiple strategies in order until it finds a unique selector.

## Default Priority Order

1. **Test IDs** (`data-testid`, `data-test`, `data-qa`)
2. **ID Attribute** (unique identifier)
3. **ARIA Label** (`aria-label`, `aria-labelledby`)
4. **ARIA Role** with accessible name
5. **Title Attribute**
6. **Placeholder** (for input fields)
7. **Name Attribute**
8. **Text Content** (for buttons, links)
9. **CSS Classes**
10. **XPath** (fallback)

## Strategy Details

### 1. Test IDs (Priority: 1)

**Attributes**: `data-testid`, `data-test`, `data-qa`

**Why First**: Most stable for automation. Explicitly added for testing purposes and unlikely to change.

**Example**:
```html
<button data-testid="submit-btn">Submit</button>
```
**Generated Selector**: `[data-testid="submit-btn"]`

---

### 2. ID Attribute (Priority: 2)

**Attribute**: `id`

**Why High Priority**: IDs should be unique on a page. Skips auto-generated numeric IDs.

**Example**:
```html
<input id="email-field" type="email">
```
**Generated Selector**: `#email-field`

---

### 3. ARIA Label (Priority: 3)

**Attributes**: `aria-label`, `aria-labelledby`

**Why Preferred**: Follows accessibility best practices. More semantic than classes.

**Example**:
```html
<button aria-label="Close dialog">×</button>
```
**Generated Selector**: `button[aria-label="Close dialog"]`

---

### 4. ARIA Role (Priority: 4)

**Attribute**: `role` (combined with other attributes)

**Why Useful**: Describes element purpose. Combined with aria-label or name for uniqueness.

**Example**:
```html
<div role="button" aria-label="Submit form">Submit</div>
```
**Generated Selector**: `[role="button"][aria-label="Submit form"]`

---

### 5. Title Attribute (Priority: 5)

**Attribute**: `title`

**Why Used**: Often describes element purpose for tooltips.

**Example**:
```html
<a href="/help" title="Get Help">?</a>
```
**Generated Selector**: `a[title="Get Help"]`

---

### 6. Placeholder (Priority: 6)

**Attribute**: `placeholder` (for inputs only)

**Why Helpful**: Describes expected input, often unique.

**Example**:
```html
<input type="text" placeholder="Enter your email">
```
**Generated Selector**: `input[type="text"][placeholder="Enter your email"]`

---

### 7. Name Attribute (Priority: 7)

**Attribute**: `name`

**Why Useful**: Common in forms, often meaningful.

**Example**:
```html
<input name="username" type="text">
```
**Generated Selector**: `input[name="username"]`

---

### 8. Text Content (Priority: 8)

**Element Text**: Visible text content

**Why Used**: User-facing text is meaningful and relatively stable.

**Example**:
```html
<button>Sign Up Now</button>
```
**Generated Selector**: `button:has-text("Sign Up Now")`

**Note**: Only works for short text (<50 characters) on buttons, links, labels, and spans.

---

### 9. CSS Classes (Priority: 9)

**Attribute**: `class`

**Why Lower Priority**: Classes often change with styling updates. Filters out state classes (focus, hover, active, disabled).

**Example**:
```html
<button class="btn btn-primary">Submit</button>
```
**Generated Selector**: `button.btn.btn-primary`

---

### 10. XPath Fallback (Priority: 10)

**Type**: Path-based selector

**When Used**: When no other strategy produces a unique selector.

**Example**:
```xpath
/html/body/div[1]/form/div[2]/button
```

---

## Configuration

### Customizing Priorities

1. Open extension popup
2. Click **Settings** tab
3. **Reorder strategies**:
   - Click ▲ to increase priority (move up)
   - Click ▼ to decrease priority (move down)
4. **Enable/Disable strategies**:
   - Toggle switch on the right
5. Click **Save Changes**

### Reset to Defaults

Click **Reset to Defaults** in Settings to restore the original priority order.

---

## Best Practices

### ✅ Recommended

- **Add test IDs** to critical elements: `data-testid="login-btn"`
- **Use semantic HTML** with ARIA attributes
- **Enable accessibility features** (helps both users and automation)
- **Keep IDs meaningful** and stable

### ❌ Avoid

- **Relying on CSS classes** for critical interactions
- **Auto-generated IDs** (numeric or random)
- **Very long text content** as selectors
- **Deeply nested XPath** (brittle)

---

## Selector Validation

The extension automatically validates that selectors are **unique**:

- ✅ Selector matches exactly **one element** → Used
- ❌ Selector matches **multiple elements** → Try next strategy
- ❌ Selector matches **zero elements** → Try next strategy

---

## Playwright Compatibility

The generated selectors follow Playwright conventions:

- `[data-testid="..."]` - Test ID selectors
- `button[aria-label="..."]` - ARIA attribute selectors  
- `button:has-text("...")` - Text content selectors
- Standard CSS selectors for classes and IDs

**Future Plans**: Export sessions directly to Playwright test format.

---

## Examples by Use Case

### Login Form

```html
<form>
  <input name="email" placeholder="Email address">
  <input name="password" type="password" placeholder="Password">
  <button data-testid="login-submit">Log In</button>
</form>
```

**Generated Selectors**:
- Email: `input[name="email"]` or `input[placeholder="Email address"]`
- Password: `input[name="password"]`
- Button: `[data-testid="login-submit"]`

### Search Field

```html
<input 
  type="search"
  aria-label="Search products"
  placeholder="Search..."
/>
```

**Generated Selector**: `input[aria-label="Search products"]` (ARIA label has priority over placeholder)

### Dynamic Content

```html
<div class="card-123 hover active">
  <button data-testid="item-cart-btn">Add to Cart</button>
</div>
```

**Generated Selector**: `[data-testid="item-cart-btn"]` (ignores dynamic classes)

---

## Troubleshooting

### Selectors Breaking After Page Updates

**Problem**: Recorded sessions fail to replay.

**Solutions**:
1. **Add test IDs** to stable elements
2. **Increase priority** of semantic attributes (ARIA, title)
3. **Decrease priority** of CSS classes
4. **Edit session** to update selectors manually

### Multiple Elements Matched

**Problem**: Selector is not unique.

**Check**:
- Are there duplicate IDs? (invalid HTML)
- Are class names too generic?
- Would adding tag name help? e.g., `button.submit` vs `.submit`

**Solutions**:
- Add `data-testid` to the element
- Use more specific selectors
- Combine multiple attributes

---

## Migration from Old Sessions

Sessions recorded before the Playwright update may use different selectors. They remain compatible because:

1. **XPath fallback** is always included
2. **Backward compatibility** is maintained
3. Sessions can be **re-recorded** for best selectors

---

## Advanced: Custom Strategies

Future versions may allow custom strategies via:
- Regular expressions
- Custom data attributes (e.g., `data-qa-*`)
- Domain-specific patterns

---

**For more information**:
- [Playwright Selectors Guide](https://playwright.dev/docs/selectors)
- [ARIA Authoring Practices](https://www.w3.org/WAI/ARIA/apg/)
- Extension Settings Tab
