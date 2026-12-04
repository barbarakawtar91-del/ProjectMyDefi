package com.mydefi.mydefi_backend.dto;

import com.mydefi.mydefi_backend.model.Statut;
import java.time.LocalDateTime;

public record StockLigne(Long medicamentId, String nom, String dosage, String forme,
                         Statut statut, LocalDateTime updatedAt) {}