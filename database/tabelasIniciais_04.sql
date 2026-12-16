CREATE TABLE prestador_foto (
    idFoto INT AUTO_INCREMENT PRIMARY KEY,
    idPrestador INT NOT NULL,
    urlFoto VARCHAR(255) NOT NULL,
    CONSTRAINT fk_foto_prestador
        FOREIGN KEY (idPrestador) REFERENCES prestador(idUsuario)
        ON DELETE CASCADE
);