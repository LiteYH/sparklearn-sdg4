# SparkLearn - Galaxy Theme Redesign

## Overview
The landing page has been completely redesigned with a stunning dark galaxy theme inspired by React Bits, featuring an interactive starfield background and smooth scroll animations.

## What Was Changed

### 1. New Components Created

#### Galaxy Component (`src/components/Galaxy.tsx`)
- **WebGL-based starfield animation** using the `ogl` library
- Features:
  - Interactive mouse repulsion effect
  - Twinkling stars with customizable colors
  - Smooth rotation and depth layers
  - Configurable density, glow intensity, and hue shift
  - Performance-optimized rendering

#### ScrollFloat Component (`src/components/ScrollFloat.tsx`)
- **Character-by-character scroll animation** using GSAP
- Features:
  - Text characters float up and fade in as you scroll
  - Configurable animation timing and easing
  - Smooth scroll-triggered animations
  - Used for section titles like "Why Choose Study App?"

### 2. Index Page Redesign (`src/pages/Index.tsx`)

#### Visual Changes:
- **Dark Background**: Changed from light theme to deep black (`#0a0a0a`)
- **Galaxy Background**: Full-screen animated starfield with interactive mouse effects
- **Gradient Overlay**: Subtle gradient for better text readability
- **Color Scheme**: 
  - Purple/Blue gradients for primary elements
  - Orange/Yellow for gamification features
  - Green/Teal for AI tutor support

#### Layout Improvements:
- **Hero Section**: 
  - Enlarged headings (up to 7xl on desktop)
  - Animated gradient text effect on "Not Harder"
  - Enhanced button styles with glow effects
  - Improved spacing and alignment

- **Features Section**:
  - Glass-morphism cards with dark backgrounds
  - Hover effects: lift, scale, rotate, and glow
  - Color-coded borders (purple, orange, green)
  - Enhanced icon containers with gradients

- **CTA Section**:
  - Gradient background with animated overlay
  - Prominent call-to-action button
  - Shadow effects with color matching

### 3. Styling Enhancements (`src/index.css`)

#### New Animations:
- `animate-fade-in-up`: Entrance animation for hero content
- `animate-fade-in`: Simple fade in for images
- `animate-pulse-slow`: Slow pulsing effect for backgrounds
- `animate-gradient`: Animated gradient text effect
- Smooth scroll behavior added globally

#### Enhanced Hover Effects:
- Scale transformations (1.05x - 1.1x)
- Smooth transitions (500ms duration)
- Color-matched shadows and glows
- Rotation effects on icons (3 degrees)

### 4. Dependencies Installed
- `gsap`: For scroll-triggered animations (was incorrectly listed as "gasp")
- `ogl`: Already installed for WebGL rendering

## Features by Section

### Hero Section
1. **Badge**: "Quality Education for Everyone" with Sparkles icon
2. **Main Heading**: Large, bold with animated gradient
3. **Description**: Clear value proposition
4. **CTA Buttons**: 
   - Primary: Gradient with glow effect
   - Secondary: Outline with backdrop blur
5. **Stats**: 10k+ learners, 500+ lessons, 98% success rate

### Features Section
1. **ScrollFloat Title**: Animated text that floats in on scroll
2. **Feature Cards**:
   - **Personalized Learning** (Purple/Blue)
   - **Gamified Experience** (Orange/Yellow)  
   - **AI Tutor Support** (Green/Teal)
3. **Hover Effects**: Cards lift, icons scale and rotate

### CTA Section
1. **Gradient Background**: Purple to blue with animated overlay
2. **Compelling Headline**: "Ready to Transform Your Learning?"
3. **Action Button**: Large, prominent with glow effect

## Interactive Features

### Galaxy Background
- **Mouse Movement**: Stars repel from cursor position
- **Auto Rotation**: Slow rotation for dynamic effect
- **Depth Layers**: Multiple layers for 3D parallax effect
- **Smooth Interpolation**: Smooth mouse tracking

### Scroll Animations
- **Character Animation**: Each letter animates individually
- **Scroll-Triggered**: Animations activate as you scroll
- **Performance-Optimized**: Uses GSAP ScrollTrigger

### Hover Interactions
- **Buttons**: Scale up, enhanced glow
- **Cards**: Lift up, border color change
- **Icons**: Scale and rotate
- **Image**: Scale and border glow

## Color Palette

### Primary Colors
- **Purple**: `#9333ea` (purple-600) - Primary actions
- **Blue**: `#2563eb` (blue-600) - Secondary accent
- **Orange**: `#ea580c` (orange-600) - Gamification
- **Green**: `#16a34a` (green-600) - AI features

### Background Colors
- **Dark Base**: `#0a0a0a` - Main background
- **Card Background**: `rgba(0, 0, 0, 0.4)` - Glass effect
- **Borders**: Color-specific with 20-50% opacity

### Text Colors
- **White**: Primary text
- **Gray-300**: `#d1d5db` - Secondary text
- **Gray-400**: `#9ca3af` - Tertiary text

## Browser Compatibility
- Modern browsers with WebGL support
- Fallback to dark background if WebGL unavailable
- Smooth scroll supported in modern browsers

## Performance Considerations
- **GPU Acceleration**: WebGL rendering offloaded to GPU
- **RequestAnimationFrame**: Smooth 60fps animations
- **Optimized Rendering**: Minimal DOM manipulation
- **Lazy Loading**: Galaxy only renders when visible

## Future Enhancements
1. Add more interactive elements
2. Implement parallax scrolling
3. Add particle effects on button clicks
4. Create theme toggle (dark/light)
5. Add more scroll animations to other sections

## How to Use

The page is now live at the root route (`/`). The Galaxy background will automatically initialize with optimal settings. All animations are scroll-based and will trigger as users navigate the page.

### Customizing Galaxy Settings
You can modify the Galaxy component props in `Index.tsx`:
```tsx
<Galaxy 
  density={1.5}           // Star density
  glowIntensity={0.5}     // Glow strength
  saturation={0.8}        // Color saturation
  hueShift={240}          // Color hue (0-360)
  rotationSpeed={0.05}    // Rotation speed
  mouseRepulsion={true}   // Mouse interaction
  mouseInteraction={true} // Enable mouse tracking
/>
```

### Customizing ScrollFloat
Modify animation properties:
```tsx
<ScrollFloat 
  animationDuration={1}              // Animation length
  ease="back.inOut(2)"               // Easing function
  scrollStart="center bottom+=50%"   // When to start
  scrollEnd="bottom bottom-=40%"     // When to end
  stagger={0.03}                     // Delay between chars
>
  Your Text Here
</ScrollFloat>
```

## Credits
- Design inspiration: React Bits (https://www.reactbits.dev/)
- Galaxy shader: Based on React Bits Galaxy component
- ScrollFloat animation: Based on React Bits scroll effects
