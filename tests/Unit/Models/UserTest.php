<?php

declare(strict_types=1);

namespace app\tests\Unit\Models;

use app\models\YiiUser;

final class UserTest extends \Codeception\Test\Unit
{
    public function testFindUserById()
    {
        /** @var YiiUser $user */
        $user = YiiUser::findIdentity(100);

        verify($user)->notEmpty();
        verify($user->username)->equals('admin');
        verify(YiiUser::findIdentity(999))->empty();
    }

    public function testFindUserByAccessToken()
    {
        /** @var YiiUser $user */
        $user = YiiUser::findIdentityByAccessToken('100-token');

        verify($user)->notEmpty();
        verify($user->username)->equals('admin');
        verify(YiiUser::findIdentityByAccessToken('non-existing'))->empty();
    }

    public function testFindUserByUsername()
    {
        /** @var YiiUser $user */
        $user = YiiUser::findByUsername('admin');

        verify($user)->notEmpty();
        verify(YiiUser::findByUsername('not-admin'))->empty();
    }

    /**
     * @depends testFindUserByUsername
     */
    public function testValidateUser()
    {
        /** @var YiiUser $user */
        $user = YiiUser::findByUsername('admin');

        verify($user->validateAuthKey('test100key'))->notEmpty();
        verify($user->validateAuthKey('test102key'))->empty();
    }
}
