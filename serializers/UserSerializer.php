<?php

namespace app\serializers;

use app\models\User;

class UserSerializer
{
    public function serialize(User $user): array
    {
        return [
            'id' => $user->id,
            'name' => $user->name,
            'surname' => $user->surname,
            'image_path' =>  $user->getUrlToImage(),
        ];
    }
}
