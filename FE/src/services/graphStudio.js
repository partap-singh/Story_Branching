class GraphStudio {
  constructor() {
    this.colorPalette = {
      start: '#ffd731',
      scene: '#4da2ff',
      good: '#34d399',
      tragic: '#fb923c',
      bad: '#f87171',
      neutral: '#e9ccff',
      edge: '#000000',
      activeEdge: '#fb4903',
      activeNode: '#ffd731'
    };
  }

  analyzeGraph(story) {
    if (!story || !story.nodes || story.nodes.length === 0) {
      return {
        isValid: false,
        status: 'EMPTY',
        errors: ['Story contains no scene nodes.'],
        warnings: [],
        cycles: [],
        unreachableNodeIds: [],
        metrics: {
          nodeCount: 0,
          edgeCount: 0,
          endingCount: 0,
          branchingFactor: 0,
          maxDepth: 0,
          narrativeEntropy: '0.00',
          reachabilityScore: '0%'
        }
      };
    }

    const nodes = story.nodes;
    const nodeMap = new Map();
    nodes.forEach((n) => nodeMap.set(n.id, n));

    const errors = [];
    const warnings = [];

    let startNode = nodeMap.get(story.startNodeId);
    if (!startNode) {
      startNode = nodes[0];
      warnings.push(`Start node was missing or invalid. Defaulting to '${startNode.title}'.`);
    }

    let edgeCount = 0;
    const adjacency = new Map();
    const inDegree = new Map();
    nodes.forEach((n) => {
      adjacency.set(n.id, []);
      inDegree.set(n.id, 0);
    });

    nodes.forEach((n) => {
      if (n.choices && Array.isArray(n.choices)) {
        n.choices.forEach((c) => {
          edgeCount++;
          if (!c.targetNodeId || !nodeMap.has(c.targetNodeId)) {
            errors.push(`Broken choice edge in scene '${n.title}': target node does not exist.`);
          } else {
            adjacency.get(n.id).push(c.targetNodeId);
            inDegree.set(c.targetNodeId, (inDegree.get(c.targetNodeId) || 0) + 1);
          }
        });
      }
    });

    const reachable = new Set();
    const queue = [startNode.id];
    reachable.add(startNode.id);

    while (queue.length > 0) {
      const current = queue.shift();
      const neighbors = adjacency.get(current) || [];
      neighbors.forEach((nbr) => {
        if (!reachable.has(nbr)) {
          reachable.add(nbr);
          queue.push(nbr);
        }
      });
    }

    const unreachableNodeIds = [];
    nodes.forEach((n) => {
      if (!reachable.has(n.id) && n.id !== startNode.id) {
        unreachableNodeIds.push(n.id);
        warnings.push(`⚠️ Orphan Scene '${n.title}' (ID: ${n.id}): Cannot be reached from Start Scene.`);
      }
    });

    nodes.forEach((n) => {
      if (!n.isEnding && (!n.choices || n.choices.length === 0)) {
        errors.push(`Dead-end without ending flag: Scene '${n.title}' has 0 choices but is not marked as an ending.`);
      }
      if (n.isEnding && n.choices && n.choices.length > 0) {
        warnings.push(`Ending scene '${n.title}' contains ${n.choices.length} outgoing choices (endings should typically terminate).`);
      }
    });

    const visited = new Set();
    const recStack = new Set();
    const cycles = [];

    const detectCycle = (nodeId, path = []) => {
      visited.add(nodeId);
      recStack.add(nodeId);
      path.push(nodeId);

      const neighbors = adjacency.get(nodeId) || [];
      for (const nbr of neighbors) {
        if (!visited.has(nbr)) {
          detectCycle(nbr, [...path]);
        } else if (recStack.has(nbr)) {
          const cyclePath = path.slice(path.indexOf(nbr)).concat(nbr);
          const cycleNames = cyclePath.map((id) => (nodeMap.get(id) ? nodeMap.get(id).title : id)).join(' → ');
          cycles.push(cycleNames);
        }
      }

      recStack.delete(nodeId);
    };

    nodes.forEach((n) => {
      if (!visited.has(n.id)) {
        detectCycle(n.id, []);
      }
    });

    if (cycles.length > 0) {
      warnings.push(`Detected ${cycles.length} recursive cycle loop(s): ${cycles.join(' | ')}`);
    }

    const nodeCount = nodes.length;
    const branchingFactor = nodeCount > 0 ? (edgeCount / Math.max(1, nodeCount)).toFixed(2) : 0;
    const endingCount = nodes.filter((n) => n.isEnding).length;

    let entropy = 0;
    const choiceCounts = nodes.map((n) => (n.choices ? n.choices.length : 0)).filter((c) => c > 0);
    if (edgeCount > 0) {
      choiceCounts.forEach((c) => {
        const p = c / edgeCount;
        entropy -= p * Math.log2(p);
      });
    }

    let maxDepth = 1;
    const depthQueue = [{ id: startNode.id, depth: 1 }];
    const depthVisited = new Map([[startNode.id, 1]]);

    while (depthQueue.length > 0) {
      const { id, depth } = depthQueue.shift();
      if (depth > maxDepth) maxDepth = depth;
      const neighbors = adjacency.get(id) || [];
      neighbors.forEach((nbr) => {
        if (!depthVisited.has(nbr) || depthVisited.get(nbr) < depth + 1) {
          depthVisited.set(nbr, depth + 1);
          depthQueue.push({ id: nbr, depth: depth + 1 });
        }
      });
    }

    const isValid = errors.length === 0;
    const status = isValid ? (warnings.length === 0 ? 'EXCELLENT' : 'GOOD_WITH_WARNINGS') : 'NEEDS_FIXES';

    return {
      isValid,
      status,
      errors,
      warnings,
      cycles,
      unreachableNodeIds,
      metrics: {
        nodeCount,
        edgeCount,
        endingCount,
        branchingFactor: parseFloat(branchingFactor),
        maxDepth,
        narrativeEntropy: entropy.toFixed(2),
        reachabilityScore: `${Math.round((reachable.size / Math.max(1, nodeCount)) * 100)}%`
      }
    };
  }
}

export const graphStudio = new GraphStudio();
