# Three Body Problem

An interactive visualization of gravitational chaos in deep space. Watch three celestial bodies interact through Newtonian gravity, creating unpredictable and beautiful orbital patterns.

![Preview](docs/og_img.png)

## Physics & Mathematics

This simulation implements the gravitational three-body problem using classical mechanics:

### Gravitational Force

Newton's law of universal gravitation between two bodies:

```
F = G × m₁ × m₂ / r²
```

Where:
- `F` = gravitational force
- `G` = gravitational constant (scaled for visualization)
- `m₁, m₂` = masses of the two bodies
- `r` = distance between bodies

### Equations of Motion

For each body `i`, the acceleration is computed from all gravitational interactions:

```
aᵢ = Σ(Fᵢⱼ / mᵢ)   for all j ≠ i
```

### Numerical Integration

The simulation uses the **leapfrog integration method** for numerical stability:

```
vᵢ(t + Δt) = vᵢ(t) + aᵢ(t) × Δt
xᵢ(t + Δt) = xᵢ(t) + vᵢ(t + Δt) × Δt
```

This symplectic integrator provides better energy conservation than standard Euler methods, making long-term orbital simulations more accurate.

### Center of Mass

The visualization tracks the center of mass to keep the system centered:

```
rcm = Σ(mᵢ × rᵢ) / Σ(mᵢ)
```

## License

MIT License - see LICENSE file for details

---

© 2025 Shangjie Lyu | [Portfolio](https://portfolio.shangjielyu.com/)
