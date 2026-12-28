// Runs before paint, so scroll scenes and entrances never flash their final state.
document.documentElement.classList.add("js");
if (!matchMedia("(prefers-reduced-motion: reduce), (height < 500px)").matches) document.documentElement.classList.add("motion");
