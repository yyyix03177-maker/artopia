import { getScore, isCompleted } from './scoreManager.js';
import { getPets } from './petManager.js';

const collectedItems = new Map();

export function addItem(item) {

  if (collectedItems.has(item.id)) return false;

  collectedItems.set(item.id, item);

  return true;
}

export function hasItem(id) {

  return collectedItems.has(id);
}

export function getInventory() {

  const items = [...collectedItems.values()];

  const pets = getPets();

  pets.forEach(pet => {

    items.push({
      id: `pet-${pet.id}`,
      name: pet.nickname || pet.name,
      icon: pet.emoji || pet.icon || '🐾',
      category: 'pet',
      description: '在精靈小屋兌換的魔法夥伴。'
    });

  });

  if (window.artopiaArtwork) {

    items.push({
      id: 'my-artwork',
      name: '我的藝術作品',
      icon: '🖼️',
      category: 'artwork',
      image: window.artopiaArtwork,
      description: '在色彩實驗室親手創作的作品。'
    });

  }

  return items;
}

export function getInventoryScore() {

  return getScore();
}

export function awardBadge(category) {

  const badges = {

    music: {
      id: 'music-badge',
      name: '音樂徽章',
      icon: '🎵',
      category: 'collectible',
      description: '通過音樂知識挑戰所獲得的徽章。'
    },

    art: {
      id: 'art-badge',
      name: '藝術徽章',
      icon: '🖼️',
      category: 'collectible',
      description: '通過藝術知識挑戰所獲得的徽章。'
    },

    color: {
      id: 'color-badge',
      name: '色彩徽章',
      icon: '🎨',
      category: 'collectible',
      description: '通過色彩知識挑戰所獲得的徽章。'
    },

    final: {
      id: 'art-crystal',
      name: '藝術水晶',
      icon: '💎',
      category: 'collectible',
      description: '成功恢復博物館藝術之光的魔法水晶。'
    }

  };

  if (!badges[category]) return false;

  const rewarded = addItem(badges[category]);

  if (
    hasItem('music-badge') &&
    hasItem('art-badge') &&
    hasItem('color-badge')
  ) {

    addItem({
      id: 'art-certificate',
      name: '藝術學習證書',
      icon: '📜',
      category: 'collectible',
      description: '完成三大領域知識挑戰的學習證明。'
    });

  }

  return rewarded;
}