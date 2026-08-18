<?php

namespace app\actions\users;

use app\models\User;
use yii\web\NotFoundHttpException;

class DeleteUserAction
{
    public function run(int $id): void
    {
        $user = User::findOne($id);

        if (!$user) {
            throw new NotFoundHttpException();
        }

        unlink(User::getImageFolderPath() . $user->image_path);
        $user->delete();
    }
}
