
import { spendScore } from './scoreManager.js';

export const petCatalog = [
  {
    id: 'cat',
    name: 'Mimi',
    emoji: '🐱',
    color: '#c4b5fd',
    price: 30
  },
  {
    id: 'rabbit',
    name: 'Momo',
    emoji: '🐰',
    color: '#f9a8d4',
    price: 50
  },
  {
    id: 'fox',
    name: 'Kuri',
    emoji: '🦊',
    color: '#fdba74',
    price: 80
  },
  {
    id: 'penguin',
    name: 'Pingu',
    emoji: '🐧',
    color: '#a5bdd5',
    price: 40
  },
  {
    id: 'dog',
    name: 'Pudding',
    emoji: '🐶',
    color: '#e6c398',
    price: 60
  },
  {
    id: 'dinosaur',
    name: 'Dino',
    emoji: '🦕',
    color: '#a8c6a0',
    price: 100
  }
];

const ownedPets = [];

let activePetId = null;

// 取得已擁有的精靈

export function getPets() {
  return ownedPets;
}

// 兌換精靈

export function buyPet(id) {

  const pet = petCatalog.find(
    item => item.id === id
  );

  if (!pet) {
    return '找不到這隻精靈。';
  }

  if (ownedPets.some(item => item.id === id)) {
    return '你已經擁有這隻精靈了！';
  }

  if (!spendScore(pet.price)) {
    return '藝術能量不足，先去完成學習任務吧！';
  }

  ownedPets.push({
    ...pet,
    nickname: pet.name,
    happiness: 50
  });

  if (!activePetId) {
    activePetId = id;
  }

  return '兌換成功！';
}

// 自由修改精靈名稱

export function renamePet(id, name) {

  const pet = ownedPets.find(
    item => item.id === id
  );

  const nickname = String(name ?? '')
    .trim()
    .slice(0, 12);

  if (!pet || !nickname) return false;

  pet.nickname = nickname;

  return true;
}

// 餵食精靈

export function feedPet(id) {

  const pet = ownedPets.find(
    item => item.id === id
  );

  if (!pet) return '找不到精靈。';

  if (pet.happiness >= 100) {
    return '精靈現在已經非常開心了！';
  }

  if (!spendScore(5)) {
    return '餵食需要 5 點藝術能量。';
  }

  pet.happiness = Math.min(
    100, pet.happiness + 20
  );

  return '餵食成功！開心度增加了。';
}

// 選擇跟隨精靈

export function selectPet(id) {

  if (ownedPets.some(item => item.id === id)) {
    activePetId = id;
  }
}

// 取得目前跟隨的精靈

export function getActivePet() {

  return ownedPets.find(
    item => item.id === activePetId
  ) || null;
}

// 取消精靈跟隨

export function hidePet() {
  activePetId = null;
}
