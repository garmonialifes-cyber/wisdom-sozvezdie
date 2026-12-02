(() => {
  const seller = {
    name: 'Светлана Устратова',
    contact: 'https://t.me/svetlana_ustratova',
  };
  const photos = {
    hand: ['img/zima-hand.jpg', 'Защитный крем для рук Zima'],
    mask: ['img/zima-mask.jpg', 'Питательная тканевая маска Zima'],
    balm: ['img/zima-balm.jpg', 'Бальзам для губ Zima'],
    winter: ['img/zima-winter-set.jpg', 'Средства Zima в подарочной композиции'],
  };

  // Срок в днях заполняется после подтверждения продавцом, 0 означает «сегодня».
  const offers = [
    {
      title: 'Защитный крем для рук Zima',
      description: 'Небольшой зимний подарок коллеге. Один крем, без упаковки.',
      price: 179, days: null, occasions: ['new-year', 'thank-you'], photos: ['hand'], seller,
    },
    {
      title: 'Маска и бальзам для губ',
      description: 'Тканевая маска для лица и бальзам для губ Zima. Без упаковки.',
      price: 318, days: null, occasions: ['new-year', 'thank-you'], photos: ['mask', 'balm'], seller,
    },
    {
      title: 'Крем для рук и маска',
      description: 'Защитный крем для рук и питательная тканевая маска Zima. Без упаковки.',
      price: 328, days: null, occasions: ['new-year', 'thank-you'], photos: ['hand', 'mask'], seller,
    },
    {
      title: 'Крем для рук и бальзам',
      description: '2 средства Zima для зимних прогулок. Крем для рук и бальзам для губ, без упаковки.',
      price: 348, days: null, occasions: ['new-year', 'thank-you'], photos: ['hand', 'balm'], seller,
    },
    {
      title: 'Зимний уход Zima',
      description: 'Кремы для лица, рук и ног, универсальный крем, маска и бальзам для губ. В комплекте подарочный пакет и бумага тишью.',
      price: 994, days: null, occasions: ['new-year', 'birthday'], photos: ['winter'], seller,
    },
  ];

  const shop = document.querySelector('#podarki');
  const filters = shop.querySelector('form');
  const { occasion, budget, deadline } = filters.elements;
  const reset = filters.querySelector('[type="reset"]');
  const grid = shop.querySelector('.gift-grid');
  const empty = shop.querySelector('.gift-empty');
  const clearDeadline = shop.querySelector('.gift-retry');
  const template = document.querySelector('#gift-card-template');
  const status = shop.querySelector('.gift-status');
  const money = new Intl.NumberFormat('ru', {
    style: 'currency', currency: 'RUB', maximumFractionDigits: 0,
  });
  const plural = new Intl.PluralRules('ru');
  const nouns = {one: 'вариант', few: 'варианта', many: 'вариантов'};

  function giftCard(offer) {
    const card = template.content.firstElementChild.cloneNode(true);
    card.querySelector('h3').textContent = offer.title;
    card.querySelector('.gift-seller').textContent = offer.seller.name;
    card.querySelector('.gift-description').textContent = offer.description;
    card.querySelector('.gift-price strong').textContent = money.format(offer.price);
    card.querySelector('.gift-eta').textContent = offer.days === null
      ? 'Срок уточняется'
      : offer.days === 0 ? 'Можно получить сегодня' : 'До ' + offer.days + ' дн.';

    const gallery = card.querySelector('.gift-photo');
    for (const key of offer.photos) {
      const [src, alt] = photos[key];
      const img = document.createElement('img');
      img.src = src;
      img.alt = alt;
      img.loading = 'lazy';
      img.decoding = 'async';
      gallery.append(img);
    }

    const order = card.querySelector('.gift-order');
    const contact = new URL(offer.seller.contact);
    contact.searchParams.set('text', 'Здравствуйте! Заинтересовал подарок «' + offer.title +
      '» из каталога WISDOM. Подскажите, пожалуйста, актуальную цену, наличие и когда его можно получить.');
    order.href = contact.href;
    order.setAttribute('aria-label', 'Уточнить цену и срок подарка «' + offer.title + '» в Telegram');
    return card;
  }

  function renderGifts() {
    const withinBudget = offers.filter(offer =>
      (!occasion.value || offer.occasions.includes(occasion.value)) &&
      (!budget.value || offer.price <= Number(budget.value)));
    const results = withinBudget.filter(offer =>
      !deadline.value || (offer.days !== null && offer.days <= Number(deadline.value)));

    reset.disabled = !occasion.value && !budget.value && !deadline.value;
    grid.replaceChildren(...results.map(giftCard));
    empty.hidden = results.length > 0;
    const hasUnknownDates = withinBudget.some(offer => offer.days === null);
    clearDeadline.hidden = !deadline.value || !hasUnknownDates;
    empty.querySelector('p').textContent = clearDeadline.hidden
      ? 'Попробуйте изменить повод, бюджет или срок.'
      : 'По вашему бюджету есть варианты. Уточните у продавца, успеет ли подарок к нужной дате.';
    if (!empty.hidden) grid.append(empty);
    const count = results.length;
    status.textContent = count
      ? count + ' ' + nouns[plural.select(count)]
      : deadline.value && withinBudget.length ? 'К этому сроку пока нет подтверждённых вариантов' : 'По этим условиям пока нет подарков';
  }

  filters.addEventListener('submit', event => event.preventDefault());
  filters.addEventListener('change', renderGifts);
  filters.addEventListener('reset', () => requestAnimationFrame(renderGifts));
  clearDeadline.addEventListener('click', () => {
    deadline.value = '';
    renderGifts();
    deadline.focus({preventScroll: true});
  });
  window.openGiftSection = occasionValue => {
    occasion.value = occasionValue || '';
    renderGifts();
    if (location.hash === '#podarki') shop.scrollIntoView();
    else location.hash = 'podarki';
  };

  renderGifts();
})();
