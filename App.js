import React, { useRef, useState } from "react";
import {
  Animated,
  Image,
  Platform,
  Pressable,
  Share,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { FRASES } from "./frases";

const IMG_FECHADO = require("./assets/biscoito.png");
const IMG_ABERTO = require("./assets/biscoitoAberto.png");


// Animações de transform/opacity só rodam no driver nativo fora da web
const USAR_NATIVO = Platform.OS !== "web";

export default function App() {
  const [frase, setFrase] = useState(null);
  const [ocupado, setOcupado] = useState(false);
  const [copiado, setCopiado] = useState(false);

  const tremida = useRef(new Animated.Value(0)).current;
  const aparecer = useRef(new Animated.Value(0)).current;

  const aberto = frase !== null;

  function sortearFrase() {
    let nova;
    do {
      nova = FRASES[Math.floor(Math.random() * FRASES.length)];
    } while (nova === frase);
    return nova;
  }

  function tremer() {
    const passo = (valor) =>
      Animated.timing(tremida, {
        toValue: valor,
        duration: 70,
        useNativeDriver: USAR_NATIVO,
      });

    return Animated.sequence([
      passo(1), passo(-1), passo(1), passo(-1), passo(1), passo(0),
    ]);
  }

  function quebrar() {
    if (ocupado) return;
    setOcupado(true);

    tremer().start(() => {
      aparecer.setValue(0);
      setFrase(sortearFrase());

      Animated.timing(aparecer, {
        toValue: 1,
        duration: 500,
        useNativeDriver: USAR_NATIVO,
      }).start(() => setOcupado(false));
    });
  }

  function novoBiscoito() {
    if (ocupado) return;
    aparecer.setValue(0);
    setFrase(null);
  }

async function compartilhar() {
  const texto = `"${frase}"`;
  try {
    if (Platform.OS === "web") {
      if (navigator.share) {
        await navigator.share({ text: texto });
      } else {
        await navigator.clipboard.writeText(texto);
        setCopiado(true);
        setTimeout(() => setCopiado(false), 2000);
      }
    } else {
      await Share.share({ message: texto });
    }
  } catch (erro) {
    // o usuário cancelou ou o compartilhamento não está disponível
  }
}
  const girar = tremida.interpolate({
    inputRange: [-1, 1],
    outputRange: ["-8deg", "8deg"],
  });

  const subirFrase = aparecer.interpolate({
    inputRange: [0, 1],
    outputRange: [16, 0],
  });

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />

      <Text style={styles.titulo}>Biscoito da Sorte</Text>

      <Pressable
        onPress={aberto ? undefined : quebrar}
        accessibilityRole="button"
        accessibilityLabel={aberto ? "Biscoito aberto" : "Quebrar o biscoito"}
      >
        <Animated.Image
          source={aberto ? IMG_ABERTO : IMG_FECHADO}
          style={[styles.img, { transform: [{ rotate: girar }] }]}
        />
      </Pressable>

      <View style={styles.areaFrase}>
        {aberto ? (
          <Animated.View
            style={[
              styles.papel,
              { opacity: aparecer, transform: [{ translateY: subirFrase }] },
            ]}
          >
            <Text style={styles.textoFrase}>{`"${frase}"`}</Text>
          </Animated.View>
        ) : (
          <Text style={styles.dica}>Toque no biscoito para quebrá-lo</Text>
        )}
      </View>

      <Pressable
        style={({ pressed }) => [styles.botao, pressed && styles.botaoPressionado]}
        onPress={aberto ? novoBiscoito : quebrar}
        disabled={ocupado}
        accessibilityRole="button"
        accessibilityLabel={aberto ? "Novo biscoito" : "Quebrar biscoito"}
      >
        <Text style={styles.textoBotao}>
          {aberto ? "Novo biscoito" : "Quebrar biscoito"}
        </Text>
      </Pressable>

      {aberto && (
        <Pressable
          style={({ pressed }) => [
            styles.botaoSecundario,
            pressed && styles.botaoPressionado,
          ]}
          onPress={compartilhar}
          accessibilityRole="button"
          accessibilityLabel="Compartilhar frase"
        >
<Text style={styles.textoBotaoSecundario}>
  {copiado ? "Frase copiada!" : "Compartilhar frase"}
</Text>        </Pressable>
      )}
    </View>
  );
}

const SERIFA = Platform.select({
  ios: "Georgia",
  android: "serif",
  default: "Georgia, 'Times New Roman', serif",
});

const sombraBotao = Platform.select({
  web: { boxShadow: "0px 4px 5px rgba(212, 160, 23, 0.3)" },
  default: {
    elevation: 6,
    shadowColor: "#D4A017",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
  },
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFF8E7",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 32,
  },

  titulo: {
    fontFamily: SERIFA,
    fontSize: 28,
    fontWeight: "bold",
    color: "#5C3D2E",
    marginBottom: 8,
  },

  img: {
    width: 240,
    height: 240,
    resizeMode: "contain",
  },

  areaFrase: {
    minHeight: 150,
    width: "100%",
    maxWidth: 420,
    alignItems: "center",
    justifyContent: "center",
    marginVertical: 16,
  },

  dica: {
    fontFamily: SERIFA,
    fontSize: 16,
    fontStyle: "italic",
    color: "#8A6A55",
    textAlign: "center",
  },

  papel: {
    backgroundColor: "#FFFDF5",
    borderWidth: 1,
    borderColor: "#E3C779",
    borderRadius: 8,
    paddingVertical: 22,
    paddingHorizontal: 24,
    width: "100%",
  },

  textoFrase: {
    fontFamily: SERIFA,
    fontSize: 20,
    lineHeight: 29,
    fontStyle: "italic",
    color: "#5C3D2E",
    textAlign: "center",
  },

  botao: {
    width: 230,
    height: 56,
    backgroundColor: "#F4B942",
    borderWidth: 2,
    borderColor: "#B8860B",
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    ...sombraBotao,
  },

  botaoPressionado: {
    opacity: 0.8,
  },

  textoBotao: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#4A2C1A",
  },

  botaoSecundario: {
    marginTop: 14,
    paddingVertical: 10,
    paddingHorizontal: 22,
    borderWidth: 1.5,
    borderColor: "#B8860B",
    borderRadius: 24,
  },

  textoBotaoSecundario: {
    fontSize: 16,
    color: "#5C3D2E",
  },
});
