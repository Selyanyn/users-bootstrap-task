import {fillPaginationPage} from '../navigation/script.js';

let page = 1;

function createEditUserPopup(user = null) {
  const isEditMode = user !== null;
  // Всплывающее окно для изменения пользователей
  const modalHtml = `
            <div class="modal" id="userModal" tabindex="-1">
                <div class="modal-dialog modal-dialog-centered">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title" id="modalTitle">Создать пользователя</h5>
                            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                        </div>
                        <div class="modal-body">
                            <form id="userForm">
                                <input type="hidden" id="userId">

                                <div class="mb-3">
                                    <label for="userName" class="form-label">Имя <span class="text-danger">*</span></label>
                                    <input type="text" class="form-control" id="userName" required>
                                    <div class="invalid-feedback">Отсутствует имя</div>
                                </div>

                                <div class="mb-3">
                                    <label for="userSurname" class="form-label">Фамилия</label>
                                    <input type="text" class="form-control" id="userSurname">
                                </div>

                                <div class="mb-3">
                                    <label for="userPassword" class="form-label">Пароль <span class="text-danger">*</span></label>
                                    <input type="password" class="form-control" id="userPassword" required>
                                    <div class="invalid-feedback">Пароль должен иметь длину в 8 символов или более, иметь заглавную, строчную буквы и специальный символ</div>
                                </div>

                                <div class="mb-3">
                                    <label for="userPasswordConfirm" class="form-label">Confirm Password <span class="text-danger">*</span></label>
                                    <input type="password" class="form-control" id="userPasswordConfirm" required>
                                    <div class="invalid-feedback">Пароли не совпадают</div>
                                </div>

                                <div class="mb-3">
                                    <label for="userImage" class="form-label">Фотография пользователя</label>
                                    <input type="file" class="form-control" id="userImage" accept="image/*">
                                    <div id="currentImagePreviewExists" >
                                        <p class="mb-1"><small>Текущее изображение:</small></p>
                                        <img id="imagePreview" src="" alt="Фото пользователя">
                                        <button type="button" class="btn btn-sm btn-outline-danger mt-2" id="removeImageBtn">Удалить изображение</button>
                                    </div>
                                    <div id="currentImagePreviewNotExists" >
                                        <p class="mb-1"><small>У пользователя изображения нет</small></p>
                                    </div>
                                </div>
                            </form>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-danger" id="deleteUserBtn">Удалить</button>
                            <button type="button" class="btn btn-primary" id="saveUserBtn">Сохранить</button>
                        </div>
                    </div>
                </div>
            </div>
        `;

  const modal = document.createRange().createContextualFragment(modalHtml).firstElementChild;
  const bootstrapModal = new bootstrap.Modal(modal);
  bootstrapModal.show();

  const imagePreview = modal.querySelector('#imagePreview');
  const currentImagePreviewExists = modal.querySelector('#currentImagePreviewExists');
  const currentImagePreviewNotExists = modal.querySelector('#currentImagePreviewNotExists');

  const userName = modal.querySelector('#userName');
  const userSurname = modal.querySelector('#userSurname');
  const userPassword = modal.querySelector('#userPassword');
  const userPasswordConfirm = modal.querySelector('#userPasswordConfirm');
  const userImage = modal.querySelector('#userImage');

  let currentImageFile = null;
  let removeCurrentImage = false;

  // Устанавлиавет окну режим создания или редактирования
  if (isEditMode) {
    const title = modal.querySelector('#modalTitle');
    title.innerText = 'Изменить пользователя ' + user['id'];

    userName.value = user['name'];
    userSurname.value = user['surname'] ?? '';

    if (user['image_path']) {
      imagePreview.src = user['image_path'] ?? '';
      currentImagePreviewExists.style.display = 'block';
      currentImagePreviewNotExists.style.display = 'none';
    } else {
      currentImagePreviewExists.style.display = 'none';
      currentImagePreviewNotExists.style.display = 'block';
    }
  }

  // Скрипт загрузки фото пользователя (показывает предпросмотр)
  userImage.addEventListener('change', function(e) {
    const file = e.target.files[0];
    if (file) {
      currentImageFile = file;
      removeCurrentImage = false;
      const reader = new FileReader();
      reader.onload = function(e) {
        imagePreview.src = e.target.result;
        currentImagePreviewExists.style.display = 'block';
        currentImagePreviewNotExists.style.display = 'none';
      };
      reader.readAsDataURL(file);
    }
  });

  // Скрипт удаления фото у пользователя (убирает предпросмотр и будет удалять фото на бекенде, если запрос отправится)
  const removeImageBtn = modal.querySelector('#removeImageBtn');
  removeImageBtn.addEventListener('click', function() {
    removeCurrentImage = true;
    currentImageFile = null;
    userImage.value = '';
    currentImagePreviewExists.style.display = 'none';
    currentImagePreviewNotExists.style.display = 'block';
  });

  // Скрипт удаления пользователя
  const deleteUserBtn = modal.querySelector('#deleteUserBtn');
  async function deleteUser(userId) {
    if (!confirm('Вы действительно хотите удалить этого пользователя?')) {
      return;
    }

    await fetch('/api/users/' + userId, {
      method: 'DELETE'
    });

    bootstrapModal.hide();
    await loadUsersPage(page);
  }
  deleteUserBtn.addEventListener('click', () => deleteUser(user['id']));

  const saveUserBtn = modal.querySelector('#saveUserBtn');

  // Валидации (проверять необходимо наличие имени и пароль)
  function validatePassword(password) {
    if (password.length < 8) {
      return { valid: false, message: 'Пароль должен иметь длину в 8 символов или больше' };
    }

    if (!/[A-Z]/.test(password)) {
      return { valid: false, message: 'Пароль должен содержать хотя бы один заглавный символ' };
    }

    if (!/[a-z]/.test(password)) {
      return { valid: false, message: 'Пароль должен содержать хотя бы один строчной символ' };
    }

    if (!/[^a-zA-Z0-9]/.test(password)) {
      return { valid: false, message: 'Пароль должен содержать хотя бы один специальный символ' };
    }

    return { valid: true };
  }

  function validateForm() {
    let isNameValid = true;
    let isPasswordValid = true;

    document.querySelectorAll('.is-invalid').forEach(el => el.classList.remove('is-invalid'));
    document.querySelectorAll('.is-valid').forEach(el => el.classList.remove('is-valid'));

    if (!userName.value.trim()) {
      userName.classList.add('is-invalid');
      isNameValid = false;
    } else {
      userName.classList.add('is-valid');
    }

    const password = userPassword.value;
    if (!password) {
      userPassword.classList.add('is-invalid');
      isPasswordValid = false;
    } else {
      const validation = validatePassword(password);
      if (!validation.valid) {
        userPassword.classList.add('is-invalid');
        userPassword.nextElementSibling.textContent = validation.message;
        isPasswordValid = false;
      } else {
        userPassword.classList.add('is-valid');
      }
    }

    if (userPassword.value !== userPasswordConfirm.value) {
      userPasswordConfirm.classList.add('is-invalid');
      isPasswordValid = false;
    } else if (userPassword.value) {
      userPasswordConfirm.classList.add('is-valid');
    }

    if (isEditMode && !userPassword.value && !userPasswordConfirm.value) {
      userPassword.classList.remove('is-invalid', 'is-valid');
      userPasswordConfirm.classList.remove('is-invalid', 'is-valid');
      isPasswordValid = true;
    }

    return isNameValid && isPasswordValid;
  }

  // Скрипт сохранения \ изменения пользователя
  async function saveUser() {
    if (!validateForm()) {
      return;
    }

    const formData = new FormData();

    formData.append('name', userName.value.trim());
    formData.append('surname', userSurname.value.trim());

    if (userPassword.value) {
      formData.append('password', userPassword.value);
    }

    if (currentImageFile) {
      formData.append('image', currentImageFile);
    } else if (isEditMode && removeCurrentImage) {
      formData.append('removeImage', 'true');
    }

    let url = '/api/users';
    const method = 'POST';

    if (isEditMode) {
      url = '/api/users/' + user['id'];
    }

    const response = await fetch(url, {
      method: method,
      body: formData
    });

    await response.json();

    bootstrapModal.hide();
    await loadUsersPage(page);
  }

  saveUserBtn.addEventListener('click', () => saveUser());

  return modal;
}

async function loadUserPopup(userId) {
  const response = await fetch('/api/users/' + userId);

  let responseBody = await response.json();
  createEditUserPopup(responseBody);
}

// Загрузка пользователей на определённой странице
async function loadUsersPage(navigationPage) {
  page = navigationPage;
  const tableBody = document.getElementById('userTableBody');

  const response = await fetch('/api/users?page=' + navigationPage);

  let responseBody = await response.json();
  let users = responseBody['users'];
  const pages = Math.ceil(responseBody['count'] / 20);

  function fillRowWithDataCallback(row, user) {
    let userCellData = [
      user['id'],
      user['name'],
      user['surname'] ?? '',
    ];

    userCellData.forEach(text => {
      const cell = document.createElement('td');
      cell.textContent = text;
      row.appendChild(cell);
    });

    const cell = document.createElement('td');
    let content;
    if (user['image_path']) {
      content = document.createElement('img');
      content.src = user['image_path'];
      content.className = 'mh-100 pagination-image';
    } else {
      content = document.createElement('span');
      content.innerText = 'Нет изображения'
    }

    cell.appendChild(content);
    row.appendChild(cell);
  }

  fillPaginationPage(
    tableBody,
    pages,
    page,
    20,
    responseBody['count'],
    users,
    fillRowWithDataCallback,
    (user, page) => loadUserPopup(user['id'], page),
    loadUsersPage,
  );
}

const createUserBtn = document.getElementById('createUserBtn');
createUserBtn.addEventListener('click', () => createEditUserPopup(null));

loadUsersPage(1);
