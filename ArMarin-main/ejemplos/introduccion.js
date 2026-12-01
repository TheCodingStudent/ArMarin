draw.background({ fill: "#F7F8F2" });

// Título
const titulo = draw.text("ArMarin", {
  x: 960, y: 190,
  fill: "#182321",
  fontSize: 92,
  anchor: "middle",
  opacity: 0
});

titulo.animate({
  opacity: 1,
  y: 170,
  duration: 900,
  easing: "easeOut"
});

// Una expresión matemática que se escribe de izquierda a derecha
const formula = draw.tex(
  String.raw`\text{Ideas} \;+\; \text{matemáticas} \;=\; \text{movimiento}`,
  { x: 960, y: 330, width: 1000, height: 100 }
);

draw.play(WriteTex(formula), { duration: 1500 });

// Una ruta poligonal dibujada punto a punto
const ruta = draw.polyline({
  points: [
    [390, 520],
    [660, 430],
    [960, 520],
    [1260, 430],
    [1530, 520]
  ],
  border: "#4D9BC3",
  borderWidth: 8
});

draw.play(DrawLine(ruta), { duration: 1500 });

// Tres primitivas con efectos distintos
const triangulo = draw.polygon({
  points: [[510, 830], [650, 590], [790, 830]],
  fill: "#A8E4C7",
  border: "#182321",
  borderWidth: 6
});

draw.play(Create(triangulo), { duration: 1200 });

const rectangulo = draw.rect({
  x: 960, y: 710,
  width: 300, height: 240,
  borderRadius: 28,
  fill: "#F07D62",
  border: "#182321",
  borderWidth: 6
});

draw.play(CreateFillIn(rectangulo), { duration: 1600 });

const circulo = draw.circle({
  x: 1410, y: 710,
  radius: 120,
  fill: "#A8E4C7",
  border: "#4D9BC3",
  borderWidth: 8
});

draw.play(FillIn(circulo), { duration: 1100 });

// Remate: entra después de las animaciones de las figuras
const cierre = draw.text("Dibuja · anima · comparte", {
  x: 960, y: 970,
  fill: "#182321",
  fontSize: 34,
  anchor: "middle",
  opacity: 0
});

cierre.animate({
  opacity: 1,
  duration: 800,
  delay: 6900,
  easing: "easeOut"
});

draw.wait(1000);
