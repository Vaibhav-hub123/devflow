const {registerUser,loginUser,refreshAccessToken} = require('../services/authService')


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

const login = async(req , res , next) => {
    try{
        const { email , password} = req.body;
        const result = await loginUser(email,password)
        
        res.cookie('refreshToken' , result.refreshToken,{
            httpOnly:true,
            secure:false,
            sameSite: "lax",
            maxAge:30*24*60*60*1000,
        });
        res.status(200).json({
            user : result.user,
            accessToken: result.accessToken
        });
    }
    catch(error){
        next(error)
    }
}

const refresh = async(req , res , next) => {
    try{
        const { refreshToken } = req.cookies;
        accessToken = await refreshAccessToken(refreshToken);
        res.status(200).json({
            accessToken: accessToken.accessToken
        });
    }
    catch(error){
        next(error)
    }
}

module.exports = {
    register,
    login,
    refresh
};