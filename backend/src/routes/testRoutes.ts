import { Router } from 'express';
import { testController } from '../controller/testController';

const router = Router();

// ~./test 에 대한 get 요청은 이 testController가 처리
router.get("/", testController);

// 아래처럼 하면  ~./test/hello 의 get요청은 아래가 처리
// router.get("/hello", testHelloController);

// 아래처럼 하면 ./test/good/ 이후의 요청은 아래 라우터가 처리함
// router.use("/good", "testGoodRoutes");

export {router as testRouter};