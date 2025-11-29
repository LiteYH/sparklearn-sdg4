# TextCursor Component

A beautiful, animated cursor trail effect that displays mathematical symbols and numbers following mouse movement. Perfect for educational applications focused on mathematics and learning.

## Features

- 🎯 **Mathematical Symbols**: Displays random mathematical symbols (∑, ∏, ∫, π, α, β, etc.) and numbers
- 🎨 **Smooth Animations**: Uses Framer Motion for fluid animations and transitions
- 🎪 **Customizable**: Highly configurable with multiple options
- 📱 **Responsive**: Works across different screen sizes
- 🌙 **Theme Support**: Supports light and dark themes
- ⚡ **Performance Optimized**: Efficient trail management with automatic cleanup

## Installation

The component is already installed in your project. Make sure you have the `motion` package:

```bash
npm install motion
```

## Usage

### Basic Usage (Random Mathematical Symbols)

```tsx
import TextCursor from './components/TextCursor';

function App() {
  return (
    <div>
      {/* This will show random mathematical symbols */}
      <TextCursor />
      {/* Your other content */}
    </div>
  );
}
```

### Custom Symbol

```tsx
<TextCursor text="π" />
<TextCursor text="∑" />
<TextCursor text="∫" />
```

### Advanced Configuration

```tsx
<TextCursor
  text="∆"                    // Specific symbol (optional)
  spacing={100}              // Distance between trail points
  followMouseDirection={true} // Rotate symbols based on mouse direction
  randomFloat={true}         // Add floating animation
  exitDuration={0.5}         // Fade out duration in seconds
  removalInterval={30}       // Cleanup interval in milliseconds
  maxPoints={15}             // Maximum number of trail points
/>
```

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `text` | `string` | `undefined` | Specific symbol to display. If not provided, random mathematical symbols are used |
| `spacing` | `number` | `80` | Distance in pixels between trail points |
| `followMouseDirection` | `boolean` | `true` | Whether symbols rotate to follow mouse movement direction |
| `randomFloat` | `boolean` | `true` | Whether symbols have floating animation |
| `exitDuration` | `number` | `0.3` | Duration in seconds for fade-out animation |
| `removalInterval` | `number` | `20` | Interval in milliseconds for removing old trail points |
| `maxPoints` | `number` | `10` | Maximum number of trail points displayed at once |

## Mathematical Symbols Included

The component includes a comprehensive set of mathematical symbols:

- **Greek Letters**: π, α, β, γ, θ, λ, μ, σ, φ, ω
- **Operators**: ∑, ∏, ∫, ∆, ∇, √, ∂
- **Comparison**: ≈, ≡, ≤, ≥, ±, ∓
- **Set Theory**: ∈, ∉, ⊂, ⊃, ∪, ∩
- **Logic**: ∀, ∃, ¬, ∧, ∨, ⊕, ⊗
- **Numbers**: 0-9
- **Special**: ∞, ×, ÷

## Styling

The component uses CSS classes that can be customized:

- `.text-cursor-container`: Main container
- `.text-cursor-inner`: Inner container
- `.text-cursor-item`: Individual trail symbols

The component supports CSS custom properties for theming:
- `--primary`: Primary color for symbols
- `--secondary`: Secondary color for gradient effects

## Performance Notes

- The component automatically limits the number of trail points (`maxPoints`)
- Old trail points are cleaned up regularly (`removalInterval`)
- Uses `useCallback` for optimized event handlers
- Positioned with `position: fixed` for global coverage

## Browser Support

- ✅ Chrome/Edge 88+
- ✅ Firefox 78+
- ✅ Safari 14+
- ✅ Mobile browsers with motion support

## Examples in Your App

The TextCursor is automatically added to your main App component and will appear on all pages. You can also create page-specific variations:

```tsx
// For a specific math lesson page
<TextCursor text="∫" maxPoints={15} spacing={60} />

// For a statistics page
<TextCursor text="σ" spacing={120} randomFloat={false} />

// For a geometry page
<TextCursor text="∆" followMouseDirection={false} />
```