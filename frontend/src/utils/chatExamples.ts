/**
 * Example chat messages showcasing KaTeX rendering capabilities
 * Use these as test cases or demo content
 */

export const EXAMPLE_MATH_MESSAGES = [
  {
    role: 'user',
    content: 'What is the quadratic formula?',
  },
  {
    role: 'assistant',
    content: `Great question! The quadratic formula is used to solve quadratic equations of the form $ax^2 + bx + c = 0$.

The formula is:

$$x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}$$

Where:
- $a$ is the coefficient of $x^2$
- $b$ is the coefficient of $x$
- $c$ is the constant term

Let me show you an example! If we have $2x^2 + 5x - 3 = 0$, then:
- $a = 2$
- $b = 5$  
- $c = -3$

Substituting into the formula:

$$x = \\frac{-5 \\pm \\sqrt{5^2 - 4(2)(-3)}}{2(2)}$$

$$x = \\frac{-5 \\pm \\sqrt{25 + 24}}{4}$$

$$x = \\frac{-5 \\pm \\sqrt{49}}{4}$$

$$x = \\frac{-5 \\pm 7}{4}$$

So the solutions are $x = \\frac{1}{2}$ or $x = -3$. Easy peasy lah! 😊`,
  },
  {
    role: 'user',
    content: 'How do I find the derivative of x^3?',
  },
  {
    role: 'assistant',
    content: `Good question! To find the derivative of $x^3$, we use the power rule.

The power rule states that:

$$\\frac{d}{dx}(x^n) = nx^{n-1}$$

For $x^3$, we have $n = 3$, so:

$$\\frac{d}{dx}(x^3) = 3x^{3-1} = 3x^2$$

Let's verify this makes sense:
- The original function $f(x) = x^3$ grows increasingly fast as $x$ increases
- Its derivative $f'(x) = 3x^2$ tells us the rate of change
- When $x = 2$, the rate of change is $3(2)^2 = 12$

This is super useful for finding slopes of tangent lines and rates of change! Want to try another example? 🚀`,
  },
  {
    role: 'user',
    content: 'What about integration?',
  },
  {
    role: 'assistant',
    content: `Ah, integration is the reverse of differentiation! Let me explain.

The general integration formula (power rule for integration) is:

$$\\int x^n \\, dx = \\frac{x^{n+1}}{n+1} + C$$

Where $C$ is the constant of integration.

For example, to integrate $x^2$:

$$\\int x^2 \\, dx = \\frac{x^{2+1}}{2+1} + C = \\frac{x^3}{3} + C$$

**Definite Integration**

When we have limits, we use the fundamental theorem of calculus:

$$\\int_a^b f(x) \\, dx = F(b) - F(a)$$

Example: Find $\\int_0^2 x^2 \\, dx$

$$\\int_0^2 x^2 \\, dx = \\left[\\frac{x^3}{3}\\right]_0^2 = \\frac{2^3}{3} - \\frac{0^3}{3} = \\frac{8}{3}$$

This represents the area under the curve $y = x^2$ from $x = 0$ to $x = 2$.

Integration is used in physics (distance from velocity), economics (total cost from marginal cost), and many other fields! 📊`,
  },
  {
    role: 'user',
    content: 'Can you show me trigonometry identities?',
  },
  {
    role: 'assistant',
    content: `Of course! Here are some important trigonometric identities:

**Pythagorean Identity:**

$$\\sin^2\\theta + \\cos^2\\theta = 1$$

**Double Angle Formulas:**

$$\\sin(2\\theta) = 2\\sin\\theta\\cos\\theta$$

$$\\cos(2\\theta) = \\cos^2\\theta - \\sin^2\\theta$$

**Sum and Difference Formulas:**

$$\\sin(A + B) = \\sin A \\cos B + \\cos A \\sin B$$

$$\\cos(A + B) = \\cos A \\cos B - \\sin A \\sin B$$

**Tangent Identity:**

$$\\tan\\theta = \\frac{\\sin\\theta}{\\cos\\theta}$$

**Reciprocal Identities:**

$$\\sec\\theta = \\frac{1}{\\cos\\theta}, \\quad \\csc\\theta = \\frac{1}{\\sin\\theta}, \\quad \\cot\\theta = \\frac{1}{\\tan\\theta}$$

These are super important for Form 4 and Form 5 add maths! Which one would you like me to explain more? 🎯`,
  },
];

/**
 * Get a random example message pair for testing
 */
export function getRandomExample(): { user: string; assistant: string } {
  const examples = [
    {
      user: 'What is the area of a circle?',
      assistant: 'The area of a circle is given by $A = \\pi r^2$, where $r$ is the radius. For example, if $r = 5$ cm, then $A = \\pi(5)^2 = 25\\pi \\approx 78.54$ cm².',
    },
    {
      user: 'How do I expand (x+2)²?',
      assistant: 'To expand $(x+2)^2$, we use the formula $(a+b)^2 = a^2 + 2ab + b^2$:\n\n$$(x+2)^2 = x^2 + 2(x)(2) + 2^2 = x^2 + 4x + 4$$\n\nEasy to remember lah!',
    },
    {
      user: 'What is the Pythagorean theorem?',
      assistant: 'The Pythagorean theorem states that in a right-angled triangle:\n\n$$a^2 + b^2 = c^2$$\n\nWhere $c$ is the hypotenuse (longest side) and $a$ and $b$ are the other two sides. For example, if $a = 3$ and $b = 4$, then $c = \\sqrt{3^2 + 4^2} = \\sqrt{9 + 16} = \\sqrt{25} = 5$.',
    },
  ];
  
  return examples[Math.floor(Math.random() * examples.length)];
}
