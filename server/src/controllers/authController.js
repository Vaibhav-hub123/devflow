const {registerUser,loginUser,refreshAccessToken,getUserById,logoutUser} = require('../services/authService')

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
        const result = await refreshAccessToken(refreshToken);
        res.cookie('refreshToken', result.refreshToken, {
            httpOnly: true,
            secure: false,
            sameSite: "lax",
            expires: result.expiresAt
        });
        res.status(200).json({
            accessToken: result.accessToken
        });
    }
    catch(error){
        next(error)
    }
}

const getMe = async(req , res , next) => {
    try{
        const userId = req.user.userId;
        const user = await getUserById(userId);
        res.status(200).json({ user });
    }
    catch(error){
        next(error)
    }
}
          
const logout = async(req , res , next) => {
    try{
        const { refreshToken } = req.cookies;

        await logoutUser(refreshToken);

        res.clearCookie('refreshToken',{
            httpOnly:true,
            secure:false,
            sameSite: "lax",
        });
        res.status(200).json({ message: 'Logged out successfully' });
    }
    catch(error){
        next(error)
    }
};
module.exports = {
    register,
    login,
    refresh,
    getMe,
    logout
};
