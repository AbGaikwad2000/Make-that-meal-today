const { initializeApp } = require('firebase-admin/app');
const { getFirestore } = require('firebase-admin/firestore');
const { HttpsError, onCall } = require('firebase-functions/v2/https');

initializeApp();

const db = getFirestore();

exports.placeOrder = onCall(async (request) => {
  if (!request.auth) {
    throw new HttpsError('unauthenticated', 'Sign in before placing an order.');
  }

  const requestedItems = request.data && request.data.items;
  if (!Array.isArray(requestedItems) || requestedItems.length === 0 || requestedItems.length > 50) {
    throw new HttpsError('invalid-argument', 'Your cart is empty or contains too many items.');
  }

  const items = [];
  let total = 0;

  for (const requestedItem of requestedItems) {
    const productId = requestedItem && requestedItem.productId;
    const unitServing = Number(requestedItem && requestedItem.unitServing);
    const quantity = Number(requestedItem && requestedItem.quantity);

    if (
      typeof productId !== 'string' ||
      !productId ||
      !Number.isInteger(unitServing) ||
      unitServing < 1 ||
      unitServing > 50 ||
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      quantity > 50
    ) {
      throw new HttpsError('invalid-argument', 'One or more cart items are invalid.');
    }

    const productSnapshot = await db.collection('products').doc(productId).get();
    if (!productSnapshot.exists || productSnapshot.data().available === false) {
      throw new HttpsError('failed-precondition', 'A dish in your cart is no longer available.');
    }

    const product = productSnapshot.data();
    const originalPrice = Number(product.price);
    const discountPrice = Number(product.discountPrice);
    const basePrice = discountPrice > 0 && discountPrice < originalPrice
      ? discountPrice
      : originalPrice;
    const baseServing = Number(product.baseServing) > 0 ? Number(product.baseServing) : 2;

    if (!Number.isFinite(basePrice) || basePrice <= 0) {
      throw new HttpsError('failed-precondition', 'A dish in your cart has an invalid price.');
    }

    const serving = unitServing * quantity;
    const perServingPrice = basePrice / baseServing;
    const lineTotal = perServingPrice * serving;
    total += lineTotal;
    items.push({
      productId,
      productName: product.productName || 'Dish',
      serving,
      quantity,
      perServingPrice,
      lineTotal,
    });
  }

  const order = {
    userId: request.auth.uid,
    email: request.auth.token.email || '',
    items,
    total,
    status: 'placed',
    paymentStatus: 'demo',
    createdAt: Date.now(),
  };
  const orderReference = await db.collection('orders').add(order);

  return {
    order: {
      id: orderReference.id,
      ...order,
    },
  };
});

exports.getMyOrders = onCall(async (request) => {
  if (!request.auth) {
    throw new HttpsError('unauthenticated', 'Sign in to view your orders.');
  }

  const snapshot = await db.collection('orders')
    .where('userId', '==', request.auth.uid)
    .get();
  const orders = snapshot.docs
    .map((document) => {
      const order = document.data();
      return {
        ...order,
        id: document.id,
        items: Array.isArray(order.items)
          ? order.items.map(({ image, ...item }) => item)
          : [],
      };
    })
    .sort((left, right) => right.createdAt - left.createdAt)
    .slice(0, 25);

  return {
    orders,
  };
});
