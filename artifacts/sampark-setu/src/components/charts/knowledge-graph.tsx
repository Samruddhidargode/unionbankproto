import { useMemo } from 'react';
import { motion } from 'framer-motion';

interface Node {
  id: string;
  label: string;
  type: string;
  size: number;
}

interface Link {
  source: string;
  target: string;
  label: string;
}

interface Props {
  nodes: Node[];
  links: Link[];
  width?: number;
  height?: number;
}

export function KnowledgeGraph({ nodes = [], links = [], width = 500, height = 300 }: Props) {
  // Simulate a layout: Central node with others orbiting
  const layout = useMemo(() => {
    const cx = width / 2;
    const cy = height / 2;
    const radius = Math.min(cx, cy) - 40;
    
    // Find biggest node for center
    const sortedNodes = [...nodes].sort((a, b) => b.size - a.size);
    const centerNode = sortedNodes[0];
    const orbitingNodes = sortedNodes.slice(1);
    
    const positions = new Map<string, { x: number, y: number }>();
    
    if (centerNode) {
      positions.set(centerNode.id, { x: cx, y: cy });
    }
    
    orbitingNodes.forEach((node, i) => {
      const angle = (i / orbitingNodes.length) * Math.PI * 2;
      positions.set(node.id, {
        x: cx + Math.cos(angle) * radius,
        y: cy + Math.sin(angle) * radius
      });
    });
    
    return positions;
  }, [nodes, width, height]);

  if (!nodes.length) return <div className="h-full flex items-center justify-center text-muted-foreground">No data</div>;

  return (
    <div className="relative w-full h-full bg-black/20 rounded-xl border border-border/50 overflow-hidden">
      <svg width={width} height={height} className="w-full h-full">
        {/* Draw Links */}
        {links.map((link, i) => {
          const sourcePos = layout.get(link.source);
          const targetPos = layout.get(link.target);
          if (!sourcePos || !targetPos) return null;
          
          return (
            <motion.g key={`link-${i}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 + i * 0.1 }}>
              <line 
                x1={sourcePos.x} y1={sourcePos.y} 
                x2={targetPos.x} y2={targetPos.y} 
                stroke="hsl(var(--border))" 
                strokeWidth={1.5} 
                strokeDasharray={link.label ? "4 4" : "none"}
              />
              {link.label && (
                <text 
                  x={(sourcePos.x + targetPos.x) / 2} 
                  y={(sourcePos.y + targetPos.y) / 2 - 5}
                  fill="hsl(var(--muted-foreground))"
                  fontSize="10"
                  textAnchor="middle"
                >
                  {link.label}
                </text>
              )}
            </motion.g>
          );
        })}
        
        {/* Draw Nodes */}
        {nodes.map((node, i) => {
          const pos = layout.get(node.id);
          if (!pos) return null;
          
          const isCenter = i === 0;
          const r = isCenter ? 25 : 15 + (node.size / 10);
          
          let fill = "hsl(var(--primary))";
          if (node.type === 'Product') fill = "hsl(var(--accent))";
          if (node.type === 'Branch') fill = "hsl(var(--secondary))";
          
          return (
            <motion.g 
              key={node.id} 
              initial={{ scale: 0, opacity: 0 }} 
              animate={{ scale: 1, opacity: 1 }} 
              transition={{ type: "spring", stiffness: 200, damping: 15, delay: i * 0.1 }}
            >
              <circle cx={pos.x} cy={pos.y} r={r} fill={fill} stroke="hsl(var(--background))" strokeWidth={3} />
              <text 
                x={pos.x} 
                y={pos.y + r + 15} 
                fill="hsl(var(--foreground))" 
                fontSize="12" 
                fontWeight="500"
                textAnchor="middle"
              >
                {node.label}
              </text>
            </motion.g>
          );
        })}
      </svg>
    </div>
  );
}
