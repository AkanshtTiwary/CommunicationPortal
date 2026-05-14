<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreMessageRequest;
use App\Models\Message;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class MessageController extends Controller
{
    /**
     * List conversations (grouped by other user + student context).
     */
    public function conversations(Request $request): JsonResponse
    {
        $userId = $request->user()->id;

        // Get unique conversation partners
        $conversations = Message::where('sender_id', $userId)
            ->orWhere('receiver_id', $userId)
            ->get()
            ->groupBy(function ($msg) use ($userId) {
                $otherUserId = $msg->sender_id === $userId ? $msg->receiver_id : $msg->sender_id;
                return $otherUserId . '-' . ($msg->student_id ?? 0);
            })
            ->map(function ($messages, $key) use ($userId) {
                $lastMessage = $messages->sortByDesc('created_at')->first();
                $otherUserId = $lastMessage->sender_id === $userId
                    ? $lastMessage->receiver_id
                    : $lastMessage->sender_id;
                $otherUser = User::select('id', 'name', 'email', 'role')->find($otherUserId);
                $student = $lastMessage->student_id ? $lastMessage->student : null;

                $unreadCount = $messages->where('receiver_id', $userId)->where('is_read', false)->count();

                return [
                    'id' => $key,
                    'other_user' => $otherUser,
                    'student' => $student ? ['id' => $student->id, 'name' => $student->name] : null,
                    'last_message' => [
                        'body' => $lastMessage->body,
                        'created_at' => $lastMessage->created_at,
                    ],
                    'unread_count' => $unreadCount,
                    'updated_at' => $lastMessage->created_at,
                ];
            })
            ->sortByDesc('updated_at')
            ->values();

        return response()->json(['conversations' => $conversations]);
    }

    /**
     * Get messages in a conversation with a specific user.
     */
    public function messages(Request $request, $conversationId): JsonResponse
    {
        $myId = $request->user()->id;

        $parts = explode('-', $conversationId);
        $otherUserId = $parts[0];
        $studentId = count($parts) > 1 ? $parts[1] : 0;

        $messages = Message::where(function ($q) use ($myId, $otherUserId) {
                $q->where(function ($q2) use ($myId, $otherUserId) {
                    $q2->where('sender_id', $myId)->where('receiver_id', $otherUserId);
                })
                ->orWhere(function ($q2) use ($myId, $otherUserId) {
                    $q2->where('sender_id', $otherUserId)->where('receiver_id', $myId);
                });
            })
            ->when($studentId > 0, function ($q) use ($studentId) {
                return $q->where('student_id', $studentId);
            }, function ($q) {
                return $q->whereNull('student_id');
            })
            ->with(['sender:id,name', 'receiver:id,name', 'student:id,name'])
            ->orderBy('created_at', 'asc')
            ->get();

        // Mark messages from the other user as read
        Message::where('sender_id', $otherUserId)
            ->where('receiver_id', $myId)
            ->when($studentId > 0, function ($q) use ($studentId) {
                return $q->where('student_id', $studentId);
            }, function ($q) {
                return $q->whereNull('student_id');
            })
            ->where('is_read', false)
            ->update(['is_read' => true]);

        return response()->json(['messages' => $messages]);
    }

    /**
     * Send a new message.
     */
    public function store(StoreMessageRequest $request): JsonResponse
    {
        $data = $request->validated();
        $data['sender_id'] = $request->user()->id;

        $message = Message::create($data);

        return response()->json([
            'message' => $message->load(['sender:id,name', 'receiver:id,name']),
        ], 201);
    }
}
