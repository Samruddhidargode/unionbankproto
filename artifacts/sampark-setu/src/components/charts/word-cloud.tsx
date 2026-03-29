import { useMemo } from 'react';
import { motion } from 'framer-motion';

interface Props {
  words: { text: string; value: number }[];
}

export function WordCloud({ words }: Props) {
  const layout = useMemo(() => {
    // Simple simulated scatter layout for prototype
    const maxVal = Math.max(...words.map(w => w.value), 1);
    
    return words.map((w, i) => {
      // Golden ratio spiraling distribution
      const angle = i * 137.5 * (Math.PI / 180);
      const radius = i * 6;
      
      const size = Math.max(12, (w.value / maxVal) * 36);
      const opacity = 0.5 + (w.value / maxVal) * 0.5;
      
      return {
        ...w,
        x: 50 + Math.cos(angle) * radius,
        y: 50 + Math.sin(angle) * radius,
        size,
        opacity,
        rotation: (i % 2 === 0 ? 0 : (i % 3 === 0 ? 90 : -0)) // Only rotate some vertical
      };
    });
  }, [words]);

  return (
    <div className="relative w-full h-full min-h-[250px] bg-card/50 rounded-xl overflow-hidden flex items-center justify-center">
      <div className="relative w-[300px] h-[200px]">
        {layout.map((item, i) => (
          <motion.span
            key={i}
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: item.opacity, scale: 1 }}
            transition={{ delay: i * 0.05 }}
            className="absolute whitespace-nowrap font-display font-bold text-transparent bg-clip-text bg-gradient-to-br from-primary to-accent drop-shadow-md cursor-default hover:opacity-100 hover:scale-110 transition-transform z-10"
            style={{
              left: `${item.x}%`,
              top: `${item.y}%`,
              transform: `translate(-50%, -50%) rotate(${item.rotation}deg)`,
              fontSize: `${item.size}px`,
              zIndex: item.size > 24 ? 20 : 10
            }}
          >
            {item.text}
          </motion.span>
        ))}
      </div>
    </div>
  );
}
