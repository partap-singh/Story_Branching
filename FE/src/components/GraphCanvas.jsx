import React, { useEffect, useRef } from 'react';
import { graphStudio } from '../services/graphStudio';

export default function GraphCanvas({
  story,
  width = 800,
  height = 460,
  activePath = [],
  onNodeSelect
}) {
  const containerRef = useRef(null);
  const onNodeSelectRef = useRef(onNodeSelect);
  onNodeSelectRef.current = onNodeSelect;

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !story || !story.nodes || story.nodes.length === 0) {
      return undefined;
    }

    const canvasWidth = Math.min(width, Math.max(320, container.clientWidth || width));
    const canvasHeight = height;

    const canvas = document.createElement('canvas');
    canvas.width = canvasWidth * 2;
    canvas.height = canvasHeight * 2;
    canvas.style.width = `${canvasWidth}px`;
    canvas.style.height = `${canvasHeight}px`;
    canvas.style.display = 'block';
    canvas.style.cursor = 'grab';
    canvas.className = 'story-graph-canvas';

    container.innerHTML = '';
    container.appendChild(canvas);

    const ctx = canvas.getContext('2d');
    ctx.scale(2, 2);

    const nodes = story.nodes;
    const startId = story.startNodeId || nodes[0].id;
    const startNode = nodes.find((n) => n.id === startId) || nodes[0];

    const levels = new Map([[startNode.id, 0]]);
    const queue = [startNode.id];

    while (queue.length > 0) {
      const currId = queue.shift();
      const currLvl = levels.get(currId);
      const currNode = nodes.find((n) => n.id === currId);
      if (currNode && currNode.choices) {
        currNode.choices.forEach((c) => {
          if (!levels.has(c.targetNodeId)) {
            levels.set(c.targetNodeId, currLvl + 1);
            queue.push(c.targetNodeId);
          }
        });
      }
    }

    const levelGroups = {};
    nodes.forEach((n) => {
      const lvl = levels.has(n.id) ? levels.get(n.id) : n.isEnding ? 3 : 1;
      if (!levelGroups[lvl]) levelGroups[lvl] = [];
      levelGroups[lvl].push(n);
    });

    const maxLevel = Math.max(...Object.keys(levelGroups).map(Number), 1);
    const colWidth = (canvasWidth - 120) / Math.max(maxLevel, 1);

    const nodePositions = new Map();
    Object.entries(levelGroups).forEach(([lvlStr, groupNodes]) => {
      const lvl = parseInt(lvlStr, 10);
      const x = 60 + lvl * colWidth;
      const rowHeight = canvasHeight / (groupNodes.length + 1);

      groupNodes.forEach((n, idx) => {
        const y = (idx + 1) * rowHeight;
        nodePositions.set(n.id, { x, y, node: n, radius: 26 });
      });
    });

    let draggedNode = null;
    let dragOffset = { x: 0, y: 0 };
    let moved = false;

    const redraw = () => {
      ctx.clearRect(0, 0, canvasWidth, canvasHeight);

      ctx.strokeStyle = 'rgba(0, 0, 0, 0.05)';
      ctx.lineWidth = 1;
      for (let x = 0; x < canvasWidth; x += 24) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvasHeight);
        ctx.stroke();
      }
      for (let y = 0; y < canvasHeight; y += 24) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvasWidth, y);
        ctx.stroke();
      }

      nodes.forEach((n) => {
        const fromPos = nodePositions.get(n.id);
        if (!fromPos || !n.choices) return;

        n.choices.forEach((c) => {
          const toPos = nodePositions.get(c.targetNodeId);
          if (!toPos) return;

          const isPathActive = activePath.includes(n.id) && activePath.includes(c.targetNodeId);

          ctx.save();
          ctx.beginPath();
          ctx.strokeStyle = isPathActive ? '#fb4903' : '#000000';
          ctx.lineWidth = isPathActive ? 3.5 : 2;
          ctx.moveTo(fromPos.x, fromPos.y);
          ctx.lineTo(toPos.x, toPos.y);
          ctx.stroke();

          const angle = Math.atan2(toPos.y - fromPos.y, toPos.x - fromPos.x);
          const arrowX = toPos.x - (toPos.radius + 2) * Math.cos(angle);
          const arrowY = toPos.y - (toPos.radius + 2) * Math.sin(angle);

          ctx.fillStyle = isPathActive ? '#fb4903' : '#000000';
          ctx.beginPath();
          ctx.moveTo(arrowX, arrowY);
          ctx.lineTo(arrowX - 10 * Math.cos(angle - Math.PI / 6), arrowY - 10 * Math.sin(angle - Math.PI / 6));
          ctx.lineTo(arrowX - 10 * Math.cos(angle + Math.PI / 6), arrowY - 10 * Math.sin(angle + Math.PI / 6));
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        });
      });

      nodes.forEach((n) => {
        const pos = nodePositions.get(n.id);
        if (!pos) return;

        const isStart = n.id === startId;
        const isEnding = n.isEnding;
        const isCurrent = activePath.length > 0 && activePath[activePath.length - 1] === n.id;

        let fillColor = graphStudio.colorPalette.scene;
        if (isStart) fillColor = graphStudio.colorPalette.start;
        else if (isEnding) {
          const et = (n.endingType || 'good').toLowerCase();
          fillColor = graphStudio.colorPalette[et] || graphStudio.colorPalette.good;
        }

        ctx.save();
        ctx.beginPath();
        ctx.arc(pos.x + 3, pos.y + 3, pos.radius, 0, Math.PI * 2);
        ctx.fillStyle = '#000000';
        ctx.fill();

        ctx.beginPath();
        ctx.arc(pos.x, pos.y, pos.radius, 0, Math.PI * 2);
        ctx.fillStyle = fillColor;
        ctx.fill();
        ctx.lineWidth = isCurrent ? 3.5 : 2;
        ctx.strokeStyle = isCurrent ? '#fb4903' : '#000000';
        ctx.stroke();

        if (isCurrent) {
          ctx.beginPath();
          ctx.arc(pos.x, pos.y, pos.radius + 6, 0, Math.PI * 2);
          ctx.strokeStyle = 'rgba(251, 73, 3, 0.6)';
          ctx.lineWidth = 2;
          ctx.stroke();
        }

        ctx.fillStyle = '#000000';
        ctx.font = "bold 11px 'Plus Jakarta Sans', sans-serif";
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        const label = isStart ? 'START' : isEnding ? 'END' : `#${nodes.indexOf(n) + 1}`;
        ctx.fillText(label, pos.x, pos.y);

        ctx.font = "800 10px 'Plus Jakarta Sans', sans-serif";
        const truncatedTitle = n.title.length > 15 ? `${n.title.slice(0, 13)}..` : n.title;
        ctx.fillText(truncatedTitle, pos.x, pos.y + pos.radius + 12);
        ctx.restore();
      });
    };

    const getMousePos = (e) => {
      const rect = canvas.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    };

    const handleMouseDown = (e) => {
      const { x, y } = getMousePos(e);
      for (const [, pos] of nodePositions.entries()) {
        const dist = Math.hypot(pos.x - x, pos.y - y);
        if (dist <= pos.radius + 4) {
          draggedNode = pos;
          moved = false;
          dragOffset = { x: pos.x - x, y: pos.y - y };
          canvas.style.cursor = 'grabbing';
          break;
        }
      }
    };

    const handleMouseMove = (e) => {
      if (!draggedNode) return;
      moved = true;
      const rect = canvas.getBoundingClientRect();
      draggedNode.x = Math.max(30, Math.min(canvasWidth - 30, e.clientX - rect.left + dragOffset.x));
      draggedNode.y = Math.max(30, Math.min(canvasHeight - 30, e.clientY - rect.top + dragOffset.y));
      redraw();
    };

    const handleMouseUp = () => {
      if (draggedNode) {
        if (!moved && onNodeSelectRef.current) {
          onNodeSelectRef.current(draggedNode.node);
        }
        draggedNode = null;
        canvas.style.cursor = 'grab';
      }
    };

    canvas.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);

    redraw();

    return () => {
      canvas.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [story, width, height, activePath]);

  if (!story || !story.nodes || story.nodes.length === 0) {
    return (
      <div className="canvas-empty-state" style={{ textAlign: 'center', padding: 40, fontWeight: 800 }}>
        Add scenes to visualize graph canvas.
      </div>
    );
  }

  return <div ref={containerRef} style={{ width: '100%', overflowX: 'auto' }} />;
}
