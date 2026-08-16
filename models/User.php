<?php

namespace app\models;

use Yii;
use yii\db\ActiveRecord;
use yii\helpers\Url;

/**
 * @property positive-int $id
 * @property non-empty-string $name
 * @property non-empty-string|null $surname
 * @property non-empty-string $password_hash
 * @property non-empty-string|null $image_path
 */
class User extends ActiveRecord
{
    public const IMAGE_PATH_ROOT = 'users/images/';

    public static function tableName(): string
    {
        return 'users';
    }

    public function getUrlToImage(): ?string
    {
        if (!$this->image_path) {
            return null;
        }

        return Url::to('@web/' . self::IMAGE_PATH_ROOT . $this->image_path, true);
    }

    public static function getImageFolderPath(): string
    {
        return Yii::getAlias('@webroot/' . User::IMAGE_PATH_ROOT);
    }
}
