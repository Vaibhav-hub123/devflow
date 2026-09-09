const registerUser = require('../services/authService')

const register = async (req , res , next ) => {
    try{
        const {name , email , password} = req.body;
        const result = await registerUser(name, email, password)

        res.cookie('refreshToken' , result.refreshToken,{
            httpOnly:true,
            secure:false,
            sameSite: "lax",
            maxAge:30*24*60*60*1000,
        });
        res.status(201).json({
            user : result.user,
            accessToken: result.accessToken
        });
    }
    catch(error){
        next(error)
    }
}

module.exports = register 