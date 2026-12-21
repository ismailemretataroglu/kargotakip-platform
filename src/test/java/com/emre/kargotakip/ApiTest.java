package com.emre.kargotakip;

import static org.hamcrest.Matchers.startsWith;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.jayway.jsonpath.JsonPath;

@SpringBootTest
@Import(TestcontainersConfig.class)
@AutoConfigureMockMvc
class ApiTest {

    @Autowired
    MockMvc mvc;

    private String login(String username, String password) throws Exception {
        String body = mvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"username":"%s","password":"%s"}
                                """.formatted(username, password)))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        return JsonPath.read(body, "$.token");
    }

    private String createShipment(String token) throws Exception {
        String body = mvc.perform(post("/api/shipments")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"senderName":"Emre","receiverName":"Ayşe",
                                 "receiverPhone":"05551112233","receiverEmail":"ayse@example.com",
                                 "originCity":"İstanbul","destinationCity":"Konya"}
                                """))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        return JsonPath.read(body, "$.trackingNumber");
    }

    @Test
    void tokensizIstekGonderiListesineErisemez() throws Exception {
        mvc.perform(get("/api/shipments"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void yanlisSifreyle401Doner() throws Exception {
        mvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"username":"admin","password":"yanlis"}
                                """))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.title").value("Giriş başarısız"));
    }

    @Test
    void musteriTakipNumarasiylaTokensizSorgulayabilirAmaTelefonuGoremez() throws Exception {
        String token = login("admin", "admin123");
        String trackingNumber = createShipment(token);

        mvc.perform(get("/api/shipments/" + trackingNumber))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.trackingNumber").value(startsWith("KT")))
                .andExpect(jsonPath("$.status").value("ACCEPTED"))
                .andExpect(jsonPath("$.receiverPhone").doesNotExist())
                .andExpect(jsonPath("$.receiverEmail").doesNotExist());
    }

    @Test
    void gecersizTelefonla400VeAlanHatasiDoner() throws Exception {
        String token = login("admin", "admin123");

        mvc.perform(post("/api/shipments")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"senderName":"Emre","receiverName":"Ayşe","receiverPhone":"123",
                                 "originCity":"İstanbul","destinationCity":"Konya"}
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.receiverPhone").exists());
    }

    @Test
    void gecersizDurumGecisi409Doner() throws Exception {
        String token = login("admin", "admin123");
        String trackingNumber = createShipment(token);

        mvc.perform(patch("/api/shipments/" + trackingNumber + "/status")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"status":"DELIVERED","location":"Konya"}
                                """))
                .andExpect(status().isConflict());
    }

    @Test
    void operatorKullaniciYonetemez() throws Exception {
        String adminToken = login("admin", "admin123");
        mvc.perform(post("/api/users")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"username":"test-operator","password":"operator123",
                                 "fullName":"Test Operatör","role":"OPERATOR"}
                                """))
                .andExpect(status().isCreated());

        String operatorToken = login("test-operator", "operator123");

        mvc.perform(get("/api/users").header("Authorization", "Bearer " + operatorToken))
                .andExpect(status().isForbidden());
        mvc.perform(get("/api/shipments").header("Authorization", "Bearer " + operatorToken))
                .andExpect(status().isOk());
    }

    @Test
    void swaggerDokumaniHerkeseAcik() throws Exception {
        mvc.perform(get("/v3/api-docs"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.info.title").value("Kargo Takip API"));
    }

    @Test
    void gonderiOlusturulunceBildirimKuyrugaGirer() throws Exception {
        String token = login("admin", "admin123");
        String trackingNumber = createShipment(token);

        mvc.perform(get("/api/notifications").param("trackingNumber", trackingNumber)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[0].trackingNumber").value(trackingNumber));
    }
}
