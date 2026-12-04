package com.mydefi.mydefi_backend.service;

import com.mydefi.mydefi_backend.dto.StockLigne;
import com.mydefi.mydefi_backend.dto.StockRequest;
import com.mydefi.mydefi_backend.model.Source;
import com.mydefi.mydefi_backend.model.Stock;
import com.mydefi.mydefi_backend.repository.MedicamentRepository;
import com.mydefi.mydefi_backend.repository.PharmacieRepository;
import com.mydefi.mydefi_backend.repository.StockRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.List;

@Service
@RequiredArgsConstructor

public class StockService {

    private final StockRepository stockRepository;
    private final PharmacieRepository pharmacieRepository;
    private final MedicamentRepository medicamentRepository;

    // Liste le stock d'une pharmacie (une ligne par médicament)
    @Transactional(readOnly = true)
    public List<StockLigne> lister(Long pharmacieId) {
        return stockRepository.findByPharmacieId(pharmacieId).stream()
                .map(s -> new StockLigne(
                        s.getMedicament().getId(),
                        s.getMedicament().getNom(),
                        s.getMedicament().getDosage(),
                        s.getMedicament().getForme(),
                        s.getStatut(),
                        s.getUpdatedAt()))
                .sorted(Comparator.comparing(StockLigne::nom, String.CASE_INSENSITIVE_ORDER))
                .toList();
    }

    // Crée le stock s'il n'existe pas, sinon le met à jour
    public Stock mettreAJour(StockRequest req) {
        Stock stock = stockRepository
                .findByPharmacieIdAndMedicamentId(req.pharmacieId(), req.medicamentId())
                .orElseGet(() -> {
                    Stock s = new Stock();
                    s.setPharmacie(pharmacieRepository.findById(req.pharmacieId())
                            .orElseThrow(() -> new IllegalArgumentException("Pharmacie introuvable")));
                    s.setMedicament(medicamentRepository.findById(req.medicamentId())
                            .orElseThrow(() -> new IllegalArgumentException("Médicament introuvable")));
                    return s;
                });
        stock.setStatut(req.statut());
        stock.setSource(Source.MANUEL);
        stock.setUpdatedAt(LocalDateTime.now());
        return stockRepository.save(stock);
    }
}