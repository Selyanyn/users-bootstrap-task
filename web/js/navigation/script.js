export function fillPaginationPage(
  tableBody,
  pages,
  page,
  limit,
  count,
  objects,
  fillRowWithDataCallback,
  loadObjectPopup,
  loadNavigationPageCallback
) {
  fillPaginationTable(tableBody, fillRowWithDataCallback, objects, loadObjectPopup, page)
  updateNavigationMenuTitle(page, limit, count);
  setPagesOfNavigationMenu(pages, page, loadNavigationPageCallback);
}

function fillPaginationTable(tableBody, fillRowWithDataCallback, objects, loadObjectPopup, page) {
  tableBody.replaceChildren();
  objects.forEach(object => {
    const row = document.createElement('tr');
    fillRowWithDataCallback(row, object)

    row.addEventListener('click', () => loadObjectPopup(object, page));
    tableBody.appendChild(row);
  });
}

function updateNavigationMenuTitle(page, limit, count) {
  // Обновление информации о пагинации
  const paginationTitle = document.getElementById('paginationTitle');
  const currentStartingPos = ((page - 1) * limit) + 1;
  const currentEndingPos = Math.min(currentStartingPos + limit - 1, count);
  paginationTitle.innerText = 'Элементы '
    + currentStartingPos
    + '-'
    + currentEndingPos
    + ' из '
    + count;
}

function setPagesOfNavigationMenu(pages, page, loadNavigationPageCallback) {
  // Хотим увидеть навигацию на первую, последнюю, текущую страничку и на три пункта назад-вперёд
  let navigationPages = [];
  navigationPages.push(1);
  let minNavPage = Math.max(2, page - 3);
  let maxNavPage = Math.min(page + 3, pages - 1);
  if (minNavPage > 2) {
    navigationPages.push('...');
  }
  for (let i = minNavPage; i < maxNavPage; i++) {
    navigationPages.push(i);
  }
  if (maxNavPage < pages - 1) {
    navigationPages.push('...');
  }
  if (pages > 1) {
    navigationPages.push(pages);
  }

  const paginationMenu = document.getElementById('paginationMenu');
  paginationMenu.replaceChildren();
  navigationPages.forEach(navigationPage => {
    const navigationElement = document.createElement('li');
    navigationElement.className = 'page-item';
    if (navigationPage === '...') {
      navigationElement.className = navigationElement.className + ' disabled';
    } else if (navigationPage === page) {
      navigationElement.className = navigationElement.className + ' active';
    } else {
      navigationElement.addEventListener('click', () => loadNavigationPageCallback(navigationPage));
    }
    navigationElement.innerHTML = '<a class="page-link" href="#">' + navigationPage + '</a>';

    paginationMenu.appendChild(navigationElement);
  });
}
