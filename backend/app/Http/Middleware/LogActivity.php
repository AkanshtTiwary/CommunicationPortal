<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class LogActivity
{
    /**
     * Handle an incoming request.
     *
     * @param  Closure(Request): (Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        // We probably don't want to log simple GET requests unless needed, but let's log everything for now
        // except maybe password fields.
        $payload = $request->except(['password', 'password_confirmation']);

        // Log to database
        \App\Models\ActivityLog::create([
            'user_id' => auth()->id() ?? null,
            'method' => $request->method(),
            'url' => $request->fullUrl(),
            'ip' => $request->ip(),
            'user_agent' => $request->header('user-agent'),
            'payload' => empty($payload) ? null : json_encode($payload),
        ]);

        // Log to laravel.log file as well
        \Illuminate\Support\Facades\Log::info('Activity Log', [
            'user_id' => auth()->id(),
            'method' => $request->method(),
            'url' => $request->fullUrl(),
            'ip' => $request->ip(),
        ]);

        // Execute the request 
        return $next($request);
    }
}
