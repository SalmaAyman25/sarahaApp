import connectDB from "./DB/connection.js"
import authRoutes from "./modules/authModule/auth_controller.js"
import messageRoute from "./modules/messageModule/message_controller.js"
import Userroute from "./modules/userModule/user_controller.js"
import { NotFoundUrlException } from "./modules/utils/exceptions.js"
import multer from "multer"
import cors from 'cors'
import { uploadFile } from "./modules/utils/multer/multer.js"
import fs from 'fs/promises'
import { auth } from "./DB/middleware/auth_middleware.js";

const bootStrap=async(app,express)=>{
    const port=process.env.PORT
    app.use(cors())
    app.use(express.json())
    await connectDB() 


app.use("/auth",authRoutes)
app.use("/message",messageRoute)
app.use("/user",Userroute)

app.user('/uploads',express.static('./uploads'))


app.all("{/*s}",(req,res,next)=>{
    return next(new NotFoundUrlException())
})

app.use((err,req,res,next)=>{
    console.log(err.stack) 
    res.status(err.cause||500).json({
        errMsg:err.message||"Internal server error",
        status:err.cause||500
    })
})

app.listen(port,()=>{
    console.log(`server running`,port);
});

const cb =(err,name)=>{
    if(err){
        return false
    }else{
        return name
    }
}
console.log(cb(null,'salma'))
}
export default bootStrap