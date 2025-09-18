import { role,userModel } from "../../DB/models/user_model.js";
import { decryption } from "../utils/crypto.js";
import { NotValidEmailException,NotFoundUrlException } from "../utils/exceptions.js";
import { successHandler } from "../utils/successhandler.js";
import fs from'fs/promises'


export const signup = async (req, res, next) => {
  const { firstName, lastName, email, password, age, gender, role, phone } =
    req.body;
  const isExist = await findOne({
    model: userModel,
    filter: {
      email,
    },
  });
  if (isExist) {
    throw new NotValidEmailException();
  }

  const user = await create({
    model: userModel,
    data: {
      firstName,
      lastName,
      email,
      password,
       age,
      gender,
      role,
      phone
    },
  });

  return successHandler({ res, data: user, status: 201 });
};

export const login = async (req, res, next) => {
  const { email, password } = req.body;
  const user = await findOne({
    model: userModel,
    filter: {
      email,
    },
  })
  console.log({postPass:password,DBPass:user.password});

  if (!user || user.checkPassword(password)) {
    throw new InvalidCredentialsException();
  }
  const accessToken = jwt.sign(
    {
      _id: user._id,
    },
    process.env.ACCESS_SIGNATURE,
    {
      expiresIn: "1 H",
    }
  );
  const refreshToken = jwt.sign(
    {
      _id: user._id,
    },
    process.env.REFRESH_SIGNATURE,
    {
      expiresIn: "7 D",
    }
  );

  return successHandler({
    res,
    data: {
      accessToken,
      refreshToken,
    },
    status: 200,
  });
};
export const getUserProfile = async (req, res, next) => {
  const id=req.params.id
  const user=await userModel.findOne(
    {_id:id,isDeleted:false})
  .select("name email phone")
  if(!user){
    next (new NotValidEmailException('user') )  
  }
  user.profileImage=`http://localhost:3000/${user.profileImage}`
  return successHandler({res,data:user})
};

export const updateBasicInfo=async(req,res,next)=>{
  const {name,age,phone}=req.body
  const user=req.user
  user.age=age||user.age
  user.name=name||  user.name
  user.phone=phone|| user.phone
  await user.save()
  return successHandler({res})
}

export const shareProfile=async(req,res,next)=>{
const user=req.user
const link=`${req.protocol}://${req.host}/user/${user._id}`
return successHandler({res,data:link})
}
export const softDelete = async (req, res,next) => {
  const { id } = req.params;
const user = await userModel.findOne({ _id: id, isDeleted: false });
        if (!user) {
      return next(new Error("User not found or already deleted"));
    }
    if(user.role=='admin'){
      throw new Error("admin can't be deleted ")
    }
  user.isDeleted = true;
  user.DeletedBy = req.user._id;
  await user.save()
  return successHandler({res})
};

export const restoreAccount=async(req,res)=>{
  const id=req.params.id
  const user=await userModel.findById(id)
  if(!user){
    throw new NotValidEmailException
  }
  if(!user.isDeleted){
throw new Error('user not deleted')
  }
if (user.DeletedBy.toString() !== req.user._id.toString()) {
  throw new Error("user not deleted");
}

user.isDeleted=false
  await user.save()
return successHandler({res,data:user})
}
export const hardDelete=async(req,res)=>{
const  user=req.user
  await user.deleteOne()
  return successHandler({res})
}

export const profileImage=async(req,res)=>{
  const path=`${req.file.destination}/${req.file.filename}`
  const user=req.user;
  if(user.profileImage){
    await fs.unlink(user.profileImage)
  }
  user.profileImage=path
  await user.save()
  return successHandler({res})
}