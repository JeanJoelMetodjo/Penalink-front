export default function Loader({ text = "Chargement..." }) {
  return (
    <div className="flex flex-col items-center justify-center gap-4">
      {/* Balance juridique animée */}
      <div className="relative w-16 h-16">
        <svg
          viewBox="0 0 64 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-16 h-16"
        >
          {/* Socle */}
          <rect x="28" y="52" width="8" height="4" rx="2" fill="#16a34a" />
          {/* Pied */}
          <rect x="20" y="55" width="24" height="3" rx="1.5" fill="#16a34a" />
          {/* Tige verticale */}
          <rect x="31" y="16" width="2" height="38" rx="1" fill="#16a34a" />
          {/* Barre horizontale */}
          <rect x="10" y="15" width="44" height="2.5" rx="1.25" fill="#16a34a" />
          {/* Corde gauche */}
          <line x1="14" y1="17" x2="14" y2="28" stroke="#16a34a" strokeWidth="1.5" strokeLinecap="round" />
          {/* Corde droite */}
          <line x1="50" y1="17" x2="50" y2="28" stroke="#16a34a" strokeWidth="1.5" strokeLinecap="round" />

          {/* Plateau gauche — animé vers le bas */}
          <g className="origin-[14px_28px] animate-[swingLeft_1.5s_ease-in-out_infinite]">
            <ellipse cx="14" cy="30" rx="8" ry="2.5" fill="#bbf7d0" stroke="#16a34a" strokeWidth="1.2" />
          </g>

          {/* Plateau droit — animé vers le haut */}
          <g className="origin-[50px_28px] animate-[swingRight_1.5s_ease-in-out_infinite]">
            <ellipse cx="50" cy="30" rx="8" ry="2.5" fill="#bbf7d0" stroke="#16a34a" strokeWidth="1.2" />
          </g>
        </svg>
      </div>
      {text && (
        <p className="text-sm text-gray-500 font-medium">{text}</p>
      )}
    </div>
  );
}