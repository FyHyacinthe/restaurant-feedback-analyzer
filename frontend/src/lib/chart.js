export const COLORS = {
  ink: '#0B1F3A',
  muted: '#5B6B7F',
  line: '#DCE3EC',
  primarySoft: '#E8EFFA',
  positif: '#1F8A5B',
  neutre: '#B7791F',
  negatif: '#C0392B',
  neutreSoft: '#FBF1DC',
  negatifSoft: '#FBE9E6',
};

// Le sentiment ne repose jamais sur la couleur seule :
// positif = plein, neutre = hachures, négatif = pointillé.
export const SWATCH = {
  positif: { backgroundColor: COLORS.positif },
  neutre: {
    backgroundImage: `repeating-linear-gradient(45deg, ${COLORS.neutre} 0 2px, ${COLORS.neutreSoft} 2px 4px)`,
  },
  negatif: {
    backgroundColor: COLORS.negatifSoft,
    backgroundImage: `radial-gradient(${COLORS.negatif} 1.2px, transparent 1.4px)`,
    backgroundSize: '5px 5px',
  },
};
