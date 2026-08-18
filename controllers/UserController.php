<?php

namespace app\controllers;

use app\actions\users\DeleteUserAction;
use app\actions\users\EditUserAction;
use app\models\User;
use app\serializers\UserSerializer;
use Yii;
use yii\rest\Controller;
use yii\web\NotFoundHttpException;
use yii\web\Response;
use yii\web\UploadedFile;

class UserController extends Controller
{
    public const ENTRIES_PER_PAGE = 20;

    private UserSerializer $userSerializer;
    private EditUserAction $editUserAction;
    private DeleteUserAction $deleteUserAction;

    public function __construct(
        $id,
        $module,
        UserSerializer $userSerializer,
        EditUserAction $editUserAction,
        DeleteUserAction $deleteUserAction,
        $config = [],
    ) {
        $this->editUserAction = $editUserAction;
        $this->userSerializer = $userSerializer;
        $this->deleteUserAction = $deleteUserAction;
        parent::__construct($id, $module, $config);
    }

    public function behaviors(): array
    {
        $behaviors = parent::behaviors();

        $behaviors['contentNegotiator']['formats'] = [
            'application/json' => Response::FORMAT_JSON,
        ];

        return $behaviors;
    }

    public function actionIndex(int $page = 1): array
    {
        $users = User::find()
            ->orderBy(['id' => SORT_ASC])
            ->offset(($page - 1) * self::ENTRIES_PER_PAGE)
            ->limit(self::ENTRIES_PER_PAGE)
            ->all();

        $usersCount = User::find()->count();

        return [
            'users' => array_map(fn (User $user) => $this->userSerializer->serialize($user), $users),
            'count' => $usersCount,
        ];
    }

    public function actionView(int $id): array
    {
        $user = User::findOne($id);

        if (!$user) {
            throw new NotFoundHttpException();
        }

        return $this->userSerializer->serialize($user);
    }

    public function actionCreate(): array
    {
        $userForm = new UserForm();
        $userForm->load(Yii::$app->request->post(), '');
        $userForm->image = UploadedFile::getInstanceByName('image');

        if ($userForm->validate()) {
            if (!$userForm->password) {
                Yii::$app->response->statusCode = 422;
                return [
                    'errors' => ['password' => 'Пароль при создании пользователя необходимо указать'],
                ];
            }

            $user = new User();
            $result = $this->editUserAction->run($user, $userForm);
            if ($result !== true) {
                Yii::$app->response->statusCode = 422;
                return $result;
            }

            return $this->userSerializer->serialize($user);
        } else {
            Yii::$app->response->statusCode = 422;
            return [
                'errors' => $userForm->getErrors(),
            ];
        }
    }

    public function actionUpdate(int $id): array
    {
        $user = User::findOne($id);

        $userForm = new UserForm();
        $userForm->load(Yii::$app->request->post(), '');
        $userForm->image = UploadedFile::getInstanceByName('image');
        if ($userForm->validate()) {
            $result = $this->editUserAction->run($user, $userForm);
            if ($result !== true) {
                Yii::$app->response->statusCode = 422;
                return $result;
            }

            return $this->userSerializer->serialize($user);
        } else {
            Yii::$app->response->statusCode = 422;
            return [
                'errors' => $userForm->getErrors(),
            ];
        }
    }

    public function actionDelete(int $id): array
    {
        $this->deleteUserAction->run($id);
        return [];
    }
}
