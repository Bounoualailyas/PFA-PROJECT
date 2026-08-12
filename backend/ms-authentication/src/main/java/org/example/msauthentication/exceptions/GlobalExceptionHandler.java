package org.example.msauthentication.exceptions;

import org.example.msauthentication.dto.response.MessageResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ControllerAdvice;
import org.springframework.web.bind.annotation.ExceptionHandler;

@ControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(RuntimeException.class)
    public ResponseEntity<MessageResponse> handleRuntimeException(RuntimeException ex) {
        String message = ex.getMessage();

        // 1. Si c'est une erreur métier connue, on renvoie le statut et le message métier
        if (message != null) {
            if (message.contains("incorrect") || message.contains("invalide")) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(new MessageResponse(message));
            }
            if (message.contains("refusé")) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN).body(new MessageResponse(message));
            }
            if (message.contains("trouvé")) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(new MessageResponse(message));
            }
            if (message.contains("utilisé")) {
                return ResponseEntity.status(HttpStatus.CONFLICT).body(new MessageResponse(message));
            }
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(new MessageResponse(message));
        }

        return ResponseEntity
                .status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(new MessageResponse("Une erreur interne du serveur est survenue."));
    }
}
