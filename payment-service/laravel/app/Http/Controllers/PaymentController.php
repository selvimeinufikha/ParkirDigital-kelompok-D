<?php

namespace App\Http\Controllers;

use App\Models\Payment;
use Illuminate\Http\Request;

class PaymentController extends Controller
{
    public function index()
    {
        return response()->json([
            'data' => Payment::all()
        ]);
    }

    public function store(Request $request)
    {
        $payment = Payment::create([
            'transaction_id' => $request->transaction_id,
            'amount' => $request->amount,
            'status' => $request->status
        ]);

        return response()->json($payment, 201);
    }
}