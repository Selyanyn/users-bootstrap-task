<?php

namespace app\controllers;

use yii\base\Model;
use yii\web\UploadedFile;

class UserForm extends Model
{
    public $name;
    public $surname;
    public $password;
    /** @var UploadedFile */
    public $image;
    public $removeImage;

    public function rules()
    {
        return [
            [
                ['name'],
                'required',
            ],
            [
                ['name', 'surname', 'password'],
                'string',
                'length' => [1, 63],
            ],
            [
                'image',
                'file',
                'mimeTypes' => 'image/*',
            ],
            [
                'password',
                'validatePassword',
            ],
            [
                'removeImage',
                'safe',
            ],
        ];
    }

    public function validatePassword($attribute, $params): void
    {
        if (!isset($this->$attribute)) {
            return;
        }

        if (strlen($this->$attribute) < 8) {
            $this->addError($this->$attribute, 'Пароль должен иметь длину в 8 символов или больше');
        }

        if (!preg_match('/[A-Z]/', $this->$attribute)) {
            $this->addError($this->$attribute, 'Пароль должен содержать хотя бы один заглавный символ');
        }

        if (!preg_match('/[a-z]/', $this->$attribute)) {
            $this->addError($this->$attribute, 'Пароль должен содержать хотя бы один строчной символ');
        }

        if (!preg_match('/[^a-zA-Z0-9]/', $this->$attribute)) {
            $this->addError($this->$attribute, 'Пароль должен содержать хотя бы один специальный символ');
        }
    }
}
