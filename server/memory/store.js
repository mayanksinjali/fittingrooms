const { randomUUID } = require('crypto');

const customers = [];
const rooms = [];
let queueSequence = 0;

function resetStore() {
  customers.length = 0;
  rooms.length = 0;
  queueSequence = 0;
  for (let index = 1; index <= 4; index += 1) {
    rooms.push({ _id: `room-${index}`, name: `Room ${index}`, status: 'free', currentCustomerId: null });
  }
}

function nextQueueNumber() {
  queueSequence += 1;
  return `Q${String(queueSequence).padStart(3, '0')}`;
}

resetStore();

module.exports = { customers, rooms, nextQueueNumber, resetStore, randomUUID };
