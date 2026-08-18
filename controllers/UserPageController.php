<?php

namespace app\controllers;

use yii\rest\Controller;
use yii\web\Response;

class UserPageController extends Controller
{
    public function behaviors()
    {
        $behaviors = parent::behaviors();

        $behaviors['contentNegotiator']['formats'] = [
            'application/json' => Response::FORMAT_HTML,
        ];

        return $behaviors;
    }

    public function actionIndex()
    {
        return $this->render('index.html');
    }
}
