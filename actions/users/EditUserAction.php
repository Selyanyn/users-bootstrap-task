<?php

namespace app\actions\users;

use app\controllers\UserForm;
use app\models\User;
use Yii;

class EditUserAction
{
    public function run(User $user, UserForm $userForm): array|true
    {
        $user->name = $userForm->name;
        $user->surname = $userForm->surname;

        if ($userForm->password) {
            $user->password_hash = Yii::$app->getSecurity()->generatePasswordHash($userForm->password);
        }

        $imagePathToRemove = null;
        if ($userForm->image) {
            $uploadPath = User::getImageFolderPath();
            if (!is_dir($uploadPath)) {
                mkdir($uploadPath, 0644, true);
            }

            $fileName = Yii::$app->security->generateRandomString() . '.' . $userForm->image->extension;
            if (!$userForm->image->saveAs($uploadPath . $fileName)) {
                return [
                    'errors' => ['image' => 'Не удалось сохранить изображение'],
                ];
            }

            $imagePathToRemove = $user->image_path;
            $user->image_path = $fileName;
        }

        if ($userForm->removeImage && $user->image_path) {
            $imagePathToRemove = $user->image_path;
            $user->image_path = null;
        }

        if ($imagePathToRemove) {
            unlink(User::getImageFolderPath() . $imagePathToRemove);
        }

        $user->save();
        return true;
    }
}
