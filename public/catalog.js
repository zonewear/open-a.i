export const products = [
  {
    id: "g365-blue",
    name: "No Days Off Hoodie",
    collection: "G365",
    color: "Electric Blue",
    tone: "#00a6dc",
    image: "g365-hoodie-blue.webp",
    description:
      "The G365 statement hoodie. Black with electric-blue graphics, a bold chest emblem, and Old Hustle New Flow sleeve artwork.",
  },
  {
    id: "magik-black",
    name: "Magik Lady Jumpsuit",
    collection: "Magik Lady",
    color: "Black / Grey",
    tone: "#252525",
    image: "magik-lady-black.webp",
    description:
      "A long-sleeve, zip-front silhouette in black and grey. Finished with the signature Magik Lady winged graphic and contrasting panel details.",
  },
  {
    id: "magik-olive",
    name: "Magik Lady Jumpsuit",
    collection: "Magik Lady",
    color: "Olive",
    tone: "#747c4e",
    image: "magik-lady-olive.webp",
    description:
      "An olive, short-sleeve silhouette with a zip front, side pocket, and signature Magik Lady winged graphic.",
  },
  {
    id: "g365-red",
    name: "No Days Off Hoodie",
    collection: "G365",
    color: "Red",
    tone: "#e62336",
    image: "g365-hoodie-red.webp",
    description:
      "The G365 statement hoodie. Black with red graphics, a bold chest emblem, and Old Hustle New Flow sleeve artwork.",
  },
  {
    id: "magik-pink",
    name: "Magik Lady Jumpsuit",
    collection: "Magik Lady",
    color: "Pink",
    tone: "#e997b5",
    image: "magik-lady-pink.webp",
    description:
      "The Magik Lady silhouette in pink. A bold colorway that brings a different energy to the collection.",
  },
  {
    id: "magik-sky",
    name: "Magik Lady Jumpsuit",
    collection: "Magik Lady",
    color: "Sky Blue",
    tone: "#8fc5f1",
    image: "magik-lady-sky-blue.webp",
    description:
      "A long-sleeve, zip-front silhouette in sky blue with vivid blue panels and the signature Magik Lady winged graphic.",
  },
];

export function filterProducts(collection = "All") {
  return products.filter(
    (product) => collection === "All" || product.collection === collection,
  );
}

export function readBag(storage) {
  try {
    const value = JSON.parse(storage.getItem("hustlers-bag") || "[]");
    return Array.isArray(value)
      ? [
          ...new Set(
            value.filter((id) => products.some((product) => product.id === id)),
          ),
        ]
      : [];
  } catch {
    return [];
  }
}

export function saveBag(storage, ids) {
  try {
    storage.setItem("hustlers-bag", JSON.stringify(ids));
    return true;
  } catch {
    return false;
  }
}
