class AIEngine {
  constructor() {
    this.lexicon = {
      thrilling: [
        'danger', 'escape', 'explode', 'sprint', 'clash', 'strike', 'fire',
        'lightning', 'storm', 'accelerate', 'pursuit', 'overload', 'breach'
      ],
      suspenseful: [
        'shadow', 'whisper', 'creak', 'darkness', 'trap', 'fog', 'mist',
        'unseen', 'clock', 'countdown', 'hidden', 'lurking', 'silence', 'tension'
      ],
      heroic: [
        'honor', 'triumph', 'courage', 'save', 'dawn', 'glory', 'legend',
        'sacred', 'valiant', 'light', 'crown', 'champion', 'freedom', 'protect'
      ],
      melancholy: [
        'forgotten', 'ruin', 'tears', 'loss', 'decay', 'sorrow', 'echo',
        'perpetual', 'solitude', 'farewell', 'grave', 'ashes', 'fading'
      ],
      peaceful: [
        'sanctuary', 'serene', 'calm', 'harmony', 'starlight', 'bloom',
        'safe', 'gentle', 'crystal', 'breeze', 'oasis', 'peace'
      ],
      dangerous: [
        'death', 'fatal', 'erased', 'abyss', 'poison', 'assassin',
        'singularity', 'rupture', 'execution', 'collapse', 'annihilation', 'blood'
      ]
    };
  }

  analyzeScene(text) {
    if (!text || typeof text !== 'string') {
      return this.getDefaultAtmosphere();
    }

    const words = text.toLowerCase().match(/\b[a-z]{3,}\b/g) || [];
    const wordCount = words.length;
    const uniqueWords = new Set(words).size;
    const lexicalDiversity = wordCount > 0 ? (uniqueWords / wordCount).toFixed(2) : 0;

    const emotionScores = {
      thrilling: 0,
      suspenseful: 0,
      heroic: 0,
      melancholy: 0,
      peaceful: 0,
      dangerous: 0
    };

    words.forEach((w) => {
      for (const [emotion, keywords] of Object.entries(this.lexicon)) {
        if (keywords.some((k) => w.includes(k))) {
          emotionScores[emotion] += 1;
        }
      }
    });

    let primaryEmotion = 'peaceful';
    let maxScore = -1;
    for (const [emotion, score] of Object.entries(emotionScores)) {
      if (score > maxScore) {
        maxScore = score;
        primaryEmotion = emotion;
      }
    }

    if (maxScore === 0) {
      primaryEmotion = text.length > 200 ? 'suspenseful' : 'peaceful';
    }

    const atmosphereMap = {
      thrilling: {
        name: 'Thrilling Action',
        emoji: '⚡',
        glowColor: 'rgba(251, 73, 3, 0.25)',
        borderColor: '#fb4903',
        particleType: 'embers',
        audioPreset: 'tension'
      },
      suspenseful: {
        name: 'Tense Suspense',
        emoji: '👁️',
        glowColor: 'rgba(92, 74, 222, 0.25)',
        borderColor: '#5c4ade',
        particleType: 'mist',
        audioPreset: 'mystery'
      },
      heroic: {
        name: 'Heroic Triumph',
        emoji: '👑',
        glowColor: 'rgba(255, 215, 49, 0.3)',
        borderColor: '#ffd731',
        particleType: 'stars',
        audioPreset: 'victory'
      },
      melancholy: {
        name: 'Melancholic Sorrow',
        emoji: '🥀',
        glowColor: 'rgba(77, 162, 255, 0.25)',
        borderColor: '#4da2ff',
        particleType: 'rain',
        audioPreset: 'drone'
      },
      peaceful: {
        name: 'Serene Harmony',
        emoji: '🌿',
        glowColor: 'rgba(85, 219, 156, 0.25)',
        borderColor: '#55db9c',
        particleType: 'leaves',
        audioPreset: 'peace'
      },
      dangerous: {
        name: 'Lethal Peril',
        emoji: '💀',
        glowColor: 'rgba(239, 68, 68, 0.3)',
        borderColor: '#ef4444',
        particleType: 'embers',
        audioPreset: 'danger'
      }
    };

    const atmosphere = atmosphereMap[primaryEmotion] || atmosphereMap.suspenseful;
    const syllables = this.estimateSyllables(text);
    const sentences = (text.match(/[.!?]+/g) || []).length || 1;
    const fleschScore = Math.max(
      0,
      Math.min(
        100,
        Math.round(206.835 - 1.015 * (wordCount / sentences) - 84.6 * (syllables / Math.max(wordCount, 1)))
      )
    );
    const readingTimeMinutes = Math.max(0.5, wordCount / 180).toFixed(1);

    return {
      primaryEmotion: atmosphere.name,
      emotionKey: primaryEmotion,
      emoji: atmosphere.emoji,
      atmosphere,
      metrics: {
        wordCount,
        uniqueWords,
        lexicalDiversity,
        fleschScore,
        readingTimeMinutes: `${readingTimeMinutes} min`
      }
    };
  }

  estimateSyllables(text) {
    const words = text.toLowerCase().match(/[a-z]+/g) || [];
    let count = 0;
    words.forEach((word) => {
      let cleaned = word.replace(/(?:[^laeiouy]|ed|es|e)$/, '');
      cleaned = cleaned.replace(/^y/, '');
      const syl = cleaned.match(/[aeiouy]{1,2}/g);
      count += syl ? syl.length : 1;
    });
    return Math.max(count, 1);
  }

  getDefaultAtmosphere() {
    return {
      primaryEmotion: 'Mysterious Lore',
      emotionKey: 'suspenseful',
      emoji: '🔮',
      atmosphere: {
        name: 'Mysterious Lore',
        emoji: '🔮',
        glowColor: 'rgba(92, 74, 222, 0.2)',
        borderColor: '#5c4ade',
        particleType: 'mist',
        audioPreset: 'mystery'
      },
      metrics: {
        wordCount: 0,
        uniqueWords: 0,
        lexicalDiversity: 0,
        fleschScore: 75,
        readingTimeMinutes: '1 min'
      }
    };
  }

  async generateScene({ prompt, genre = 'adventure', location = '', characters = '', isEnding = false, endingType = 'good' }) {
    const genreTones = {
      adventure: ['ancient glyphs', 'untamed wilderness', 'hidden mechanism', 'golden relic', 'crumbling rope bridge', 'echoing canyon'],
      cyberpunk: ['neon rain', 'sub-dermal neural link', 'black ICE protocol', 'quantum cyberdeck', 'holographic billboards', 'monomolecular blade'],
      fantasy: ['enchanted runes', 'arcane celestial gate', 'astral guardian', 'crystal vortex', 'dragonfire embers', 'spellbook of eternity'],
      mystery: ['stopped pocket watch', 'clandestine cipher', 'shadowy conspirator', 'scent of bitter almonds', 'secret mahogany bookshelf', 'distant thunder'],
      'sci-fi': ['tachyon rupture', 'gravitational singularity', 'quantum causality loop', 'antimatter containment', 'hyperspace conduit', 'synthetic android'],
      horror: ['whispering shadows', 'blood-red moon', 'eldritch chanting', 'shivering floorboards', 'abyssal eye', 'chilling draft']
    };

    const tones = genreTones[genre.toLowerCase()] || genreTones.adventure;
    const tone1 = tones[Math.floor(Math.random() * tones.length)];
    const tone2 = tones[Math.floor(Math.random() * tones.length)];

    const charList = characters ? characters.split(',').map((c) => c.trim()).filter(Boolean) : ['The Explorer'];
    const charName = charList[0] || 'The Wanderer';
    const locName = location || 'The Forgotten Chamber';

    let generatedTitle = '';
    let generatedText = '';

    if (isEnding) {
      if (endingType === 'good') {
        generatedTitle = `The Triumph of ${locName}`;
        generatedText = `Through unwavering resolve and strategic foresight, ${charName} overcomes the trials of the ${locName}. The energy of the ${tone1} resonates in perfect alignment with the ${tone2}, ushering in a glorious new dawn. Your legendary journey concludes in complete victory.`;
      } else if (endingType === 'tragic') {
        generatedTitle = `The Sacrifice at ${locName}`;
        generatedText = `The immense power of the ${tone1} proves too overwhelming. To prevent catastrophe across the realm, ${charName} seals the vortex from within ${locName}, remaining as the perpetual sentinel between light and shadow.`;
      } else {
        generatedTitle = `The Fall of ${locName}`;
        generatedText = `The shadows deepen as the ${tone1} fails. Trapped amidst the unforgiving depths of ${locName}, ${charName} watches the final glimmer of hope fade into eternal night.`;
      }
    } else {
      generatedTitle = prompt ? prompt.slice(0, 30).toUpperCase() : `Encounter at ${locName}`;
      generatedText = `${charName} arrives at ${locName}, where the faint hum of ${tone1} vibrates through the surroundings. Every instinct warns of imminent danger, yet the promise of uncovering the ${tone2} pulls you onward. Ahead lie critical paths that will irrevocably alter your fate.`;
    }

    return {
      title: generatedTitle,
      text: generatedText,
      location: locName,
      characters: charList,
      isEnding,
      endingType: isEnding ? endingType : null
    };
  }

  async autoSynthesizeStoryTree({ title, genre = 'adventure' }) {
    const ts = Date.now();
    const rootId = `node_${ts}_root`;
    const branchAId = `node_${ts}_A`;
    const branchBId = `node_${ts}_B`;
    const goodEndId = `node_${ts}_good`;
    const tragicEndId = `node_${ts}_tragic`;
    const badEndId = `node_${ts}_bad`;

    const rootScene = await this.generateScene({ prompt: `${title}: The Beginning`, genre, location: 'The Origin', isEnding: false });
    const sceneA = await this.generateScene({ prompt: `${title}: Path of Valor`, genre, location: 'The High Spires', isEnding: false });
    const sceneB = await this.generateScene({ prompt: `${title}: Path of Shadows`, genre, location: 'The Low Catacombs', isEnding: false });
    const goodEnd = await this.generateScene({ prompt: `${title}: The Victorious Destiny`, genre, location: 'The Sanctum of Triumph', isEnding: true, endingType: 'good' });
    const tragicEnd = await this.generateScene({ prompt: `${title}: The Bittersweet Sacrifice`, genre, location: 'The Silent Peak', isEnding: true, endingType: 'tragic' });
    const badEnd = await this.generateScene({ prompt: `${title}: The Dark Abyss`, genre, location: 'The Void Horizon', isEnding: true, endingType: 'bad' });

    const coverByGenre = {
      adventure: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1000&q=80',
      cyberpunk: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=1000&q=80',
      'sci-fi': 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1000&q=80',
      mystery: 'https://images.unsplash.com/photo-1509114397022-ed747cca3f65?auto=format&fit=crop&w=1000&q=80',
      fantasy: 'https://images.unsplash.com/photo-1514539079130-25950c84af65?auto=format&fit=crop&w=1000&q=80',
      horror: 'https://images.unsplash.com/photo-1508739773434-c26b3d09e071?auto=format&fit=crop&w=1000&q=80'
    };

    const nodes = [
      {
        id: rootId,
        title: rootScene.title || 'The Journey Begins',
        text: rootScene.text,
        location: rootScene.location,
        characters: rootScene.characters,
        isEnding: false,
        endingType: null,
        choices: [
          { id: `c_${ts}_1`, text: 'Ascend toward the High Spires of Valor', targetNodeId: branchAId },
          { id: `c_${ts}_2`, text: 'Descend into the Low Catacombs of Shadows', targetNodeId: branchBId }
        ]
      },
      {
        id: branchAId,
        title: sceneA.title || 'The High Spires',
        text: sceneA.text,
        location: sceneA.location,
        characters: sceneA.characters,
        isEnding: false,
        endingType: null,
        choices: [
          { id: `c_${ts}_3`, text: 'Channel ancient cosmic harmony', targetNodeId: goodEndId },
          { id: `c_${ts}_4`, text: 'Risk everything in a desperate gambit', targetNodeId: tragicEndId }
        ]
      },
      {
        id: branchBId,
        title: sceneB.title || 'The Low Catacombs',
        text: sceneB.text,
        location: sceneB.location,
        characters: sceneB.characters,
        isEnding: false,
        endingType: null,
        choices: [
          { id: `c_${ts}_5`, text: 'Navigate the shifting labyrinth carefully', targetNodeId: tragicEndId },
          { id: `c_${ts}_6`, text: 'Succumb to the seductive whispers of the dark', targetNodeId: badEndId }
        ]
      },
      {
        id: goodEndId,
        title: goodEnd.title || 'Triumphant Awakening',
        text: goodEnd.text,
        location: goodEnd.location,
        characters: goodEnd.characters,
        isEnding: true,
        endingType: 'good',
        choices: []
      },
      {
        id: tragicEndId,
        title: tragicEnd.title || 'The Eternal Watcher',
        text: tragicEnd.text,
        location: tragicEnd.location,
        characters: tragicEnd.characters,
        isEnding: true,
        endingType: 'tragic',
        choices: []
      },
      {
        id: badEndId,
        title: badEnd.title || 'Lost to the Shadows',
        text: badEnd.text,
        location: badEnd.location,
        characters: badEnd.characters,
        isEnding: true,
        endingType: 'bad',
        choices: []
      }
    ];

    return {
      title: title || 'AI-Synthesized Branching Universe',
      genre,
      description:
        'An AI-generated interactive branching adventure featuring multiple narrative branches and dynamic choice consequences.',
      status: 'published',
      imageURL: coverByGenre[genre] || coverByGenre.adventure,
      nodes,
      startNodeId: rootId
    };
  }

  recommendStories(user, stories) {
    if (!stories || stories.length === 0) return [];

    const genres = ['adventure', 'cyberpunk', 'fantasy', 'mystery', 'sci-fi', 'horror'];
    const userVector = {};
    genres.forEach((g) => {
      userVector[g] = 0.2;
    });

    if (user && user.completedStories) {
      stories.forEach((s) => {
        if (user.completedStories.includes(s.id) && s.genre) {
          const g = s.genre.toLowerCase();
          if (userVector[g] !== undefined) userVector[g] += 1.0;
        }
      });
    }

    const ranked = stories.map((story) => {
      const storyGenre = (story.genre || 'adventure').toLowerCase();
      const affinity = userVector[storyGenre] || 0.2;
      const nodeFactor = Math.min(1.0, (story.nodes ? story.nodes.length : 1) / 8);

      const rawScore = affinity * 0.7 + nodeFactor * 0.3;
      const matchPercent = Math.min(99, Math.max(72, Math.round(70 + rawScore * 28)));

      let reason = `Matches your preference for high-branching ${storyGenre.toUpperCase()} narratives.`;
      if (user && user.completedStories && user.completedStories.includes(story.id)) {
        reason = 'Previously explored! Discover alternative unvisited branches & endings.';
      }

      return {
        ...story,
        aiMatchPercent: matchPercent,
        aiReason: reason
      };
    });

    return ranked.sort((a, b) => b.aiMatchPercent - a.aiMatchPercent);
  }
}

export const aiEngine = new AIEngine();
