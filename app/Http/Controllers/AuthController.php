<?php

namespace App\Http\Controllers;

use App\Http\Requests\LoginRequest;
use App\Http\Requests\RegisterRequest;
use App\Models\User;
use PHPOpenSourceSaver\JWTAuth\JWTGuard;

class AuthController extends Controller
{
    /**
     * Guard JWT. Docblock ini cuma buat editor.
     *
     * @return JWTGuard
     */
    private function guard()
    {
        return auth('api');
    }

    // register method
    public function register(RegisterRequest $request)
    {
        $user = User::create([
            'name' => $request->name,
            'email' => $request->email,
            'password' => $request->password,
        ]);

        return response()->json([
            'message' => 'User registered successfully',
            'user' => $user
        ], 201);
    }

    // login method
    public function login(LoginRequest $request)
    {
        $credentials = $request->only('email', 'password');

        $token = $this->guard()->attempt($credentials);

        if (!$token) {
            return response()->json([
                'message' => 'Invalid email or password'
            ], 401);
        }

        return response()->json([
            'message' => 'Login successfully',
            'user' => $this->guard()->user(),
            'token' => $token
        ]);
    }

    // me method
    public function me()
    {
        return response()->json([
            'user' => $this->guard()->user()
        ], 200);
    }

    // logout method
    public function logout()
    {
        $this->guard()->logout();

        return response()->json(['message' => 'Successfully logged out']);
    }
}