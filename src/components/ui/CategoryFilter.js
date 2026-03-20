"use client";

export default function CategoryFilter({ categories, selected, onChange }) {
  return (
    <div className="flex flex-wrap gap-2">
      <button
        onClick={() => onChange("")}
        className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all border ${
          selected === ""
            ? "bg-green-600 text-white border-green-600 shadow-sm"
            : "bg-white text-gray-600 border-gray-200 hover:border-green-300 hover:text-green-600"
        }`}
      >
        Toutes
      </button>
      {categories.map((cat) => (
        <button
          key={cat.id}
          onClick={() => onChange(cat.id)}
          className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all border ${
            selected === cat.id
              ? "bg-green-600 text-white border-green-600 shadow-sm"
              : "bg-white text-gray-600 border-gray-200 hover:border-green-300 hover:text-green-600"
          }`}
        >
          {cat.nom}
        </button>
      ))}
    </div>
  );
}