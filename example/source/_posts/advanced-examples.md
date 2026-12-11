---
title:  "Advanced examples"
date: 2017-01-01
categories: [media]
description: "Showcase of images, embeds, KaTeX and syntax highlighting."
---

![Swiss Alps](https://user-images.githubusercontent.com/4943215/55412536-edbba180-5567-11e9-9c70-6d33bca3f8ed.jpg)

<!--more-->

## Math

Equations are typeset with KaTeX when the site builds. Use `$…$` for inline math and `$$` on separate lines for display math.

[Euler's formula](https://en.wikipedia.org/wiki/Euler%27s_formula) relates the  complex exponential function to the trigonometric functions.

$$
e^{i\theta}=\cos(\theta)+i\sin(\theta)
$$

The [Euler-Lagrange](https://en.wikipedia.org/wiki/Lagrangian_mechanics) differential equation is the fundamental equation of calculus of variations.

$$
\frac{\mathrm{d}}{\mathrm{d}t} \left ( \frac{\partial L}{\partial \dot{q}} \right ) = \frac{\partial L}{\partial q}
$$

The [Schrödinger equation](https://en.wikipedia.org/wiki/Schr%C3%B6dinger_equation) describes how the quantum state of a quantum system changes with time.

$$
i\hbar\frac{\partial}{\partial t} \Psi(\mathbf{r},t) = \left [ \frac{-\hbar^2}{2\mu}\nabla^2 + V(\mathbf{r},t)\right ] \Psi(\mathbf{r},t)
$$

## Code

Fence code with three backticks and a language name for syntax highlighting.

```c line_number:true
static void asyncEnabled(Dict* args, void* vAdmin, String* txid, struct Allocator* requestAlloc)
{
    struct Admin* admin = Identity_check((struct Admin*) vAdmin);
    int64_t enabled = admin->asyncEnabled;
    Dict d = Dict_CONST(String_CONST("asyncEnabled"), Int_OBJ(enabled), NULL);
    Admin_sendMessage(&d, txid, admin);
}
```

## Gists

You can embed gists the following way:

```html
<script src="https://gist.github.com/fb5e60735c6617f83bc275b7ae86cff7.js"> </script>
```

<script src="https://gist.github.com/fb5e60735c6617f83bc275b7ae86cff7.js"> </script>

## Images

Put an image in `public/assets/` and embed it with `![title](/assets/name.jpg)`.

![Flower](https://user-images.githubusercontent.com/4943215/55412447-bcdb6c80-5567-11e9-8d12-b1e35fd5e50c.jpg)

[Flower](https://unsplash.com/photos/iGrsa9rL11o) by Tj Holowaychuk

## Embedded content

You can also embed for example from YouTube:

<iframe class="video" src="https://www.youtube.com/embed/_C0A5zX-iqM" allowfullscreen></iframe>

